import assert from "node:assert/strict";
import { test } from "node:test";
import { Bank, BITS, MAX_AMOUNT } from "./bank.ts";
import { commit, proveBit, verifyBit, type BitProof } from "./bit-proof.ts";
import { Circuit } from "./circuit.ts";
import { acceptLink, newIdentity, startLink } from "./link.ts";
import { add, encode, mul, Point, randomScalar, scalar, sub } from "./math.ts";
import { compareTotal, connect, run, type Attack } from "./protocol.ts";
import { open, parabolaAtZero, shareAt, split } from "./shamir.ts";

const session = new Uint8Array(32).fill(7);
const pick = (n: number) => Math.floor(Math.random() * n);

test("shares rebuild the secret, and a changed share is noticed", () => {
  for (let i = 0; i < 200; i++) {
    const secret = randomScalar();
    const shares = split(secret);
    assert.equal(open(shares), secret);
    const liar = pick(3);
    shares[liar] = add(shares[liar], randomScalar());
    assert.equal(open(shares), null);
  }
});

test("one share fits every possible secret", () => {
  for (const bank of [0, 1, 2]) {
    const share = split(scalar(1))[bank];
    // For any other secret there is exactly one line through the same share.
    for (const other of [0n, 5n, randomScalar()]) {
      const slope = mul(sub(share, other), Point.Fn.inv(scalar(bank + 1)));
      assert.equal(shareAt(other, slope, bank), share);
    }
  }
});
test("the parabola weights multiply two shared values", () => {
  for (let i = 0; i < 100; i++) {
    const [a, b] = [randomScalar(), randomScalar()];
    const [x, y] = [split(a), split(b)];
    const product = parabolaAtZero.reduce((sum, w, j) => add(sum, mul(w, mul(x[j], y[j]))), 0n);
    assert.equal(product, mul(a, b));
  }
});

test("bit proofs accept 0 and 1, and nothing else", () => {
  const context = encode("test", 1);
  for (const bit of [0, 1] as const) {
    const r = randomScalar();
    const C = commit(scalar(bit), r);
    const proof = proveBit(bit, r, C, context);
    assert.ok(verifyBit(proof, C, context));
    assert.ok(!verifyBit(proof, C, encode("test", 2)), "a proof cannot move to another place");
    assert.ok(!verifyBit(proof, commit(scalar(bit), randomScalar()), context), "or to another commitment");
    for (let i = 0; i < 4; i++) {
      const bent = [...proof] as BitProof;
      bent[i] = add(bent[i], 1n);
      assert.ok(!verifyBit(bent, C, context));
    }
  }
  for (const value of [2n, 5n, scalar(-1), randomScalar()]) {
    const r = randomScalar();
    const C = commit(value, r);
    for (const claim of [0, 1] as const) assert.ok(!verifyBit(proveBit(claim, r, C, context), C, context));
  }
});

test("links refuse changed, repeated, reordered and impersonated messages", () => {
  const [a, b, mallory] = [newIdentity(0), newIdentity(1), newIdentity(0)];
  const { offer, finish } = startLink(session, a, b);
  const { reply, link: bobSide } = acceptLink(session, b, a, offer);
  const aliceSide = finish(reply);
  const text = new TextEncoder().encode("hello");
  const first = aliceSide.seal(text);
  const second = aliceSide.seal(text);
  assert.notDeepEqual(first, second);
  assert.throws(() => bobSide.open(second), "out of order");
  const changed = first.slice();
  changed[0] ^= 1;
  assert.throws(() => bobSide.open(changed), "changed");
  assert.deepEqual(bobSide.open(first), text);
  assert.throws(() => bobSide.open(first), "repeated");
  assert.deepEqual(bobSide.open(second), text);
  assert.throws(() => aliceSide.open(aliceSide.seal(text)), "reflected back to its sender");

  assert.throws(() => acceptLink(session, b, a, startLink(session, mallory, b).offer), "wrong signer");
  assert.throws(() => acceptLink(new Uint8Array(32), b, a, offer), "offer from another session");
  const other = startLink(session, a, b);
  assert.throws(() => other.finish(reply), "reply to a different offer");
});

test("the shared calculation matches ordinary arithmetic", () => {
  const cases: [number, number, number, number][] = [
    [0, 0, 0, 1], [1, 0, 0, 1], [0, 0, 1, 2], [MAX_AMOUNT, MAX_AMOUNT, MAX_AMOUNT, 3069], [MAX_AMOUNT, MAX_AMOUNT, MAX_AMOUNT, 3070],
    [400, 400, 199, 1000], [400, 400, 200, 1000], [990, 9, 0, 1000], [990, 10, 0, 1000], [512, 512, 0, 1024], [511, 512, 0, 1024],
  ];
  for (let i = 0; i < 300; i++) cases.push([pick(1024), pick(1024), pick(1024), 1 + pick(3500)]);
  const banks = [0, 1, 2].map((id) => new Bank(id, 0));
  connect(banks, session);
  for (const [a, b, c, limit] of cases) {
    banks.forEach((bank) => (bank.wires.length = 0));
    for (const amount of [a, b, c])
      for (let i = 0; i < BITS; i++) split(scalar((amount >> i) & 1)).forEach((s, bank) => banks[bank].wires.push(s));
    const answer = compareTotal(new Circuit(banks, (_f, _t, p) => p), limit);
    assert.equal(open(banks.map((bank) => bank.wires[answer])), a + b + c >= limit ? 1n : 0n, `${a}+${b}+${c} vs ${limit}`);
  }
});

test("a full run gives the right answer on both sides of the limit", async () => {
  const over = await run({ amounts: [400, 350, 250], limit: 1000 });
  assert.deepEqual([over.overLimit, over.stopped], [true, null]);
  const under = await run({ amounts: [400, 350, 249], limit: 1000 });
  assert.deepEqual([under.overLimit, under.stopped], [false, null]);
  assert.ok(over.seen.every((rows) => rows.length === 2 && rows.every((r) => r.shares.length === BITS)));
  assert.equal(new Set(over.seen.flat().flatMap((r) => r.shares)).size, 6 * BITS, "shares do not repeat");
});

test("every attack stops the run before an answer comes out", async () => {
  const expected: Record<Attack, [string, string]> = {
    "negative amount": ["check", "proof"],
    "changed message": ["check", "message"],
    "false answer": ["open", "answer"],
  };
  for (const [attack, [step, kind]] of Object.entries(expected)) {
    const result = await run({ amounts: [400, 350, 300], limit: 1000, attack: attack as Attack });
    assert.equal(result.overLimit, null, attack);
    assert.deepEqual(result.stopped, { step, attack: kind });
  }
});

test("a share that does not match the public commitment is refused", () => {
  const banks = [0, 1].map((id) => new Bank(id, 700));
  const { sealed, packets } = banks[0].sealAmount(session);
  assert.equal(banks[1].checkAmount(session, banks[0].peer, sealed, packets[1]), null);
  assert.equal(banks[1].checkAmount(session, banks[0].peer, sealed, packets[2]), "share");
  assert.equal(banks[1].checkAmount(session, banks[1].peer, sealed, packets[1]), "signature");
  assert.equal(banks[1].checkAmount(new Uint8Array(32), banks[0].peer, sealed, packets[1]), "signature");
});
