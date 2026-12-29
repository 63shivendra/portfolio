import { add, G, H, hashToScalar, mul, randomScalar, sub, times, timesPublic, type Element } from "./math.ts";

/** Pedersen commitment: hides the value perfectly, even from a quantum computer. */
export const commit = (value: bigint, blinding: bigint) => times(G, value).add(times(H, blinding));

export type BitProof = [c0: bigint, c1: bigint, z0: bigint, z1: bigint];

const challenge = (context: Uint8Array, C: Element, a0: Element, a1: Element) =>
  hashToScalar("bit proof", context, C.toBytes(), a0.toBytes(), a1.toBytes());

/**
 * Zero-knowledge proof that a commitment holds 0 or 1, without saying which.
 * Two Schnorr proofs joined by OR (Cramer, Damgard, Schoenmakers), made
 * non-interactive with Fiat-Shamir. The false branch is simulated.
 */
export function proveBit(bit: 0 | 1, blinding: bigint, C: Element, context: Uint8Array): BitProof {
  const targets = [C, C.subtract(G)];
  const fake = 1 - bit;
  const nonce = randomScalar();
  const c: bigint[] = [];
  const z: bigint[] = [];
  const a: Element[] = [];
  c[fake] = randomScalar();
  z[fake] = randomScalar();
  a[fake] = times(H, z[fake]).subtract(times(targets[fake], c[fake]));
  a[bit] = times(H, nonce);
  c[bit] = sub(challenge(context, C, a[0], a[1]), c[fake]);
  z[bit] = add(nonce, mul(c[bit], blinding));
  return [c[0], c[1], z[0], z[1]];
}

export function verifyBit([c0, c1, z0, z1]: BitProof, C: Element, context: Uint8Array) {
  const a0 = timesPublic(H, z0).subtract(timesPublic(C, c0));
  const a1 = timesPublic(H, z1).subtract(timesPublic(C.subtract(G), c1));
  return add(c0, c1) === challenge(context, C, a0, a1);
}
