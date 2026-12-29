import { commit, proveBit, verifyBit, type BitProof } from "./bit-proof.ts";
import { Link, newIdentity, sign, verify, type Peer } from "./link.ts";
import { add, encode, G, H, mul, packScalars, Point, randomScalar, scalar, timesPublic, unpackScalars, type Element } from "./math.ts";
import { parabolaAtZero, shareAt, split } from "./shamir.ts";
import { concatBytes } from "@noble/hashes/utils.js";

/** Amounts are whole thousands of rupees in 10 bits: up to 1,023, or Rs 10.23 lakh. */
export const BITS = 10;
export const MAX_AMOUNT = 2 ** BITS - 1;

/** What a bank publishes about its amount: two commitments and one proof for each bit. */
export type SealedAmount = { body: Uint8Array; signature: Uint8Array };
const BIT_BYTES = 32 + 32 + 4 * 32;

const bitContext = (session: Uint8Array, dealer: number, bit: number) => encode("bit", session, dealer, bit);
const bodyToSign = (session: Uint8Array, dealer: number, body: Uint8Array) => encode("sealed amount", session, dealer, body);

/** One bank. Its amount and its shares never leave this object except as sealed packets. */
export class Bank {
  readonly id: number;
  readonly links = new Map<number, Link>();
  /** This bank's share of every value in the calculation. Same positions in every bank. */
  readonly wires: bigint[] = [];
  readonly identity;
  #amount: number;

  constructor(id: number, amount: number) {
    if (!Number.isInteger(amount) || amount < 0 || amount > MAX_AMOUNT) throw new RangeError("amount out of range");
    this.id = id;
    this.#amount = amount;
    this.identity = newIdentity(id);
  }

  get peer(): Peer {
    return { id: this.id, publicKey: this.identity.publicKey };
  }

  /** Splits the amount bit by bit. `negative` makes this bank cheat: its top bit becomes -1. */
  sealAmount(session: Uint8Array, negative = false) {
    const published: Uint8Array[] = [];
    const packets: bigint[][] = [[], [], []];
    for (let i = 0; i < BITS; i++) {
      const cheat = negative && i === BITS - 1;
      const bit = cheat ? 0 : (((this.#amount >> i) & 1) as 0 | 1);
      const value = cheat ? scalar(-1) : scalar(bit);
      const [blinding, slope, blindingSlope] = [randomScalar(), randomScalar(), randomScalar()];
      const C = commit(value, blinding);
      published.push(
        C.toBytes(),
        commit(slope, blindingSlope).toBytes(),
        packScalars(proveBit(bit, blinding, C, bitContext(session, this.id, i))),
      );
      for (const bank of [0, 1, 2]) packets[bank].push(shareAt(value, slope, bank), shareAt(blinding, blindingSlope, bank));
      this.wires[this.id * BITS + i] = shareAt(value, slope, this.id);
    }
    const body = concatBytes(...published);
    const sealed: SealedAmount = { body, signature: sign(bodyToSign(session, this.id, body), this.identity) };
    return { sealed, packets: packets.map(packScalars) };
  }

  /** Returns the reason for refusing another bank's sealed amount, or null when all is well. */
  checkAmount(session: Uint8Array, dealer: Peer, { body, signature }: SealedAmount, packet: Uint8Array) {
    if (!verify(signature, bodyToSign(session, dealer.id, body), dealer)) return "signature" as const;
    if (body.length !== BITS * BIT_BYTES) return "proof" as const;
    let shares: bigint[];
    const at = scalar(this.id + 1);
    try {
      shares = unpackScalars(packet, BITS * 2);
      for (let i = 0; i < BITS; i++) {
        const row = body.subarray(i * BIT_BYTES, (i + 1) * BIT_BYTES);
        const C = Point.fromBytes(row.subarray(0, 32)) as Element;
        const slope = Point.fromBytes(row.subarray(32, 64)) as Element;
        const proof = unpackScalars(row.subarray(64), 4) as BitProof;
        if (!verifyBit(proof, C, bitContext(session, dealer.id, i))) return "proof" as const;
        // The private share must sit on the line the bank committed to in public.
        const mine = timesPublic(G, shares[i * 2]).add(timesPublic(H, shares[i * 2 + 1]));
        if (!mine.equals(C.add(timesPublic(slope, at)))) return "share" as const;
      }
    } catch {
      return "proof" as const;
    }
    for (let i = 0; i < BITS; i++) this.wires[dealer.id * BITS + i] = shares[i * 2];
    return null;
  }

  /** Local step: constant + sum of (coefficient * wire). No message needed. */
  linear(constant: bigint, terms: [bigint, number][]) {
    this.wires.push(terms.reduce((sum, [k, w]) => add(sum, mul(k, this.wires[w])), constant));
  }

  /** Multiplies pairs of shares, then splits each product again. Row b of the result goes to bank b. */
  reshareProducts(pairs: [number, number][]) {
    const out: bigint[][] = [[], [], []];
    for (const [a, b] of pairs) split(mul(this.wires[a], this.wires[b])).forEach((s, bank) => out[bank].push(s));
    return out;
  }

  /** Folds the three re-shared products back into one ordinary share each. */
  foldProducts(rows: bigint[][]) {
    rows[0].forEach((_, i) => {
      this.wires.push(rows.reduce((sum, row, bank) => add(sum, mul(parabolaAtZero[bank], row[i])), 0n));
    });
  }
}
