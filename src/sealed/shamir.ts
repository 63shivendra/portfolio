import { add, mul, randomScalar, scalar, sub } from "./math.ts";

/**
 * Shamir sharing for three banks. A secret s becomes the line f(x) = s + slope * x.
 * Bank i holds f(i + 1). One point says nothing about s; two points give the line.
 */
export const shareAt = (secret: bigint, slope: bigint, bank: number) =>
  add(secret, mul(slope, scalar(bank + 1)));

export function split(secret: bigint, slope = randomScalar()) {
  return [0, 1, 2].map((bank) => shareAt(secret, slope, bank));
}

/** Null when the three points are not on one line, which means somebody lied. */
export function open([a, b, c]: bigint[]) {
  if (add(a, c) !== add(b, b)) return null;
  return sub(add(a, a), b);
}

/**
 * Multiplying two shared values locally gives points on a parabola.
 * These weights read a parabola at x = 0 from its values at 1, 2 and 3.
 */
export const parabolaAtZero = [scalar(3), scalar(-3), scalar(1)];
