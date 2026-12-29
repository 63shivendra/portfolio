import { ristretto255, ristretto255_hasher } from "@noble/curves/ed25519.js";
import { sha512 } from "@noble/hashes/sha2.js";
import { concatBytes, randomBytes, utf8ToBytes } from "@noble/hashes/utils.js";

/** The prime-order group ristretto255. Shares, commitments and proofs all use its scalar field. */
export const Point = ristretto255.Point;
export type Element = InstanceType<typeof Point>;

const F = Point.Fn;
export const add = (a: bigint, b: bigint) => F.add(a, b);
export const sub = (a: bigint, b: bigint) => F.sub(a, b);
export const mul = (a: bigint, b: bigint) => F.mul(a, b);
export const scalar = (n: bigint | number) => F.create(BigInt(n));

const fromWide = (bytes: Uint8Array) => {
  let n = 0n;
  for (let i = bytes.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(bytes[i]);
  return F.create(n);
};

/** 64 random bytes reduced to a 253-bit field: the bias is about 2^-259. */
export const randomScalar = () => fromWide(randomBytes(64));

/** Every part is length-prefixed, so two different inputs can never encode to the same bytes. */
export function encode(label: string, ...parts: (Uint8Array | string | number)[]) {
  const out: Uint8Array[] = [];
  for (const part of [`SealedCheck/v1/${label}`, ...parts]) {
    const bytes = part instanceof Uint8Array ? part : utf8ToBytes(String(part));
    const size = new Uint8Array(4);
    new DataView(size.buffer).setUint32(0, bytes.length);
    out.push(size, bytes);
  }
  return concatBytes(...out);
}

export const hashToScalar = (label: string, ...parts: (Uint8Array | string | number)[]) =>
  fromWide(sha512(encode(label, ...parts)));

export const packScalars = (values: bigint[]) => concatBytes(...values.map((v) => F.toBytes(v)));

/** Throws on a wrong length or on any value outside the field. */
export function unpackScalars(bytes: Uint8Array, count: number) {
  if (bytes.length !== count * 32) throw new Error("wrong number of values");
  return Array.from({ length: count }, (_, i) => F.fromBytes(bytes.subarray(i * 32, i * 32 + 32)));
}

export const G = Point.BASE;
/** Hashed to the group, so nobody knows how it relates to G. */
export const H = ristretto255_hasher.hashToCurve(utf8ToBytes("second generator"), {
  DST: "SealedCheck/v1/ristretto255_XMD:SHA-512_R255MAP_RO_",
}) as Element;
H.precompute(8);

/** Constant-time multiply for secrets. The library rejects zero, so zero is handled here. */
export const times = (p: Element, s: bigint) => (s === 0n ? Point.ZERO : p.multiply(s));
/** Faster multiply for public values only. */
export const timesPublic = (p: Element, s: bigint) => p.multiplyUnsafe(s);
