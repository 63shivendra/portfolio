import { chacha20poly1305 } from "@noble/ciphers/chacha.js";
import { x25519 } from "@noble/curves/ed25519.js";
import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { concatBytes, utf8ToBytes } from "@noble/hashes/utils.js";
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { encode } from "./math.ts";

export type Identity = { id: number; publicKey: Uint8Array; secretKey: Uint8Array };
export type Peer = Pick<Identity, "id" | "publicKey">;

const context = utf8ToBytes("SealedCheck/v1");

export const newIdentity = (id: number): Identity => ({ id, ...ml_dsa65.keygen() });
export const sign = (message: Uint8Array, who: Identity) => ml_dsa65.sign(message, who.secretKey, { context });
export function verify(signature: Uint8Array, message: Uint8Array, who: Peer) {
  try {
    return ml_dsa65.verify(signature, message, who.publicKey, { context });
  } catch {
    return false;
  }
}

/** One encrypted direction pair. Counters are the nonces, so replays and reordering fail. */
export class Link {
  #sendKey: Uint8Array;
  #receiveKey: Uint8Array;
  #sent = 0;
  #received = 0;

  constructor(sendKey: Uint8Array, receiveKey: Uint8Array) {
    this.#sendKey = sendKey;
    this.#receiveKey = receiveKey;
  }

  seal(message: Uint8Array) {
    return chacha20poly1305(this.#sendKey, nonce(this.#sent++)).encrypt(message);
  }

  /** Throws if a single bit changed on the way, or if the packet is old or out of order. */
  open(packet: Uint8Array) {
    const message = chacha20poly1305(this.#receiveKey, nonce(this.#received)).decrypt(packet);
    this.#received++;
    return message;
  }
}

function nonce(counter: number) {
  const bytes = new Uint8Array(12);
  new DataView(bytes.buffer).setBigUint64(4, BigInt(counter));
  return bytes;
}

export type Offer = { x: Uint8Array; kem: Uint8Array; signature: Uint8Array };
export type Reply = { x: Uint8Array; cipherText: Uint8Array; signature: Uint8Array };

const offerBytes = (session: Uint8Array, from: number, to: number, o: Pick<Offer, "x" | "kem">) =>
  encode("offer", session, from, to, o.x, o.kem);
const replyBytes = (offer: Uint8Array, r: Pick<Reply, "x" | "cipherText">) =>
  encode("reply", sha256(offer), r.x, r.cipherText);

/** Both secrets feed the key, so an attacker has to break X25519 and ML-KEM. */
function deriveKeys(kemSecret: Uint8Array, xSecret: Uint8Array, transcript: Uint8Array) {
  const keys = hkdf(sha256, concatBytes(kemSecret, xSecret), sha256(transcript), encode("link keys"), 64);
  return [keys.slice(0, 32), keys.slice(32)];
}

export function startLink(session: Uint8Array, me: Identity, peer: Peer) {
  const x = x25519.keygen();
  const kem = ml_kem768.keygen();
  const open = { x: x.publicKey, kem: kem.publicKey };
  const signed = offerBytes(session, me.id, peer.id, open);
  const offer: Offer = { ...open, signature: sign(signed, me) };
  const finish = (reply: Reply) => {
    const transcript = replyBytes(signed, reply);
    if (!verify(reply.signature, transcript, peer)) throw new Error("the reply is not signed by the expected bank");
    const [toPeer, toMe] = deriveKeys(
      ml_kem768.decapsulate(reply.cipherText, kem.secretKey),
      x25519.getSharedSecret(x.secretKey, reply.x),
      transcript,
    );
    return new Link(toPeer, toMe);
  };
  return { offer, finish };
}

export function acceptLink(session: Uint8Array, me: Identity, peer: Peer, offer: Offer) {
  const signed = offerBytes(session, peer.id, me.id, offer);
  if (!verify(offer.signature, signed, peer)) throw new Error("the offer is not signed by the expected bank");
  const x = x25519.keygen();
  const { cipherText, sharedSecret } = ml_kem768.encapsulate(offer.kem);
  const open = { x: x.publicKey, cipherText };
  const transcript = replyBytes(signed, open);
  const [toMe, toPeer] = deriveKeys(sharedSecret, x25519.getSharedSecret(x.secretKey, offer.x), transcript);
  return { reply: { ...open, signature: sign(transcript, me) } as Reply, link: new Link(toPeer, toMe) };
}
