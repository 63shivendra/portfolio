import type { Bank } from "./bank.ts";
import { add, packScalars, scalar, unpackScalars } from "./math.ts";
import { split } from "./shamir.ts";

/** Carries a packet between two banks. The page uses it to count traffic and to stage an attack. */
export type Network = (from: number, to: number, packet: Uint8Array) => Uint8Array;

const ONE = scalar(1);
const MINUS = scalar(-1);
const MINUS_TWO = scalar(-2);

/** Runs one shared calculation in all three banks at once. A wire is a position, never a value. */
export class Circuit {
  readonly banks: Bank[];
  readonly network: Network;
  multiplications = 0;

  constructor(banks: Bank[], network: Network) {
    this.banks = banks;
    this.network = network;
  }

  linear(terms: [bigint, number][], constant = 0n) {
    this.banks.forEach((bank) => bank.linear(constant, terms));
    return this.banks[0].wires.length - 1;
  }

  /** rows[from][to] are the values bank `from` sends to bank `to`. Returns them grouped by receiver. */
  #exchange(rows: bigint[][][]) {
    return this.banks.map((receiver) =>
      this.banks.map((sender) => {
        const row = rows[sender.id][receiver.id];
        if (sender === receiver) return row;
        const packet = sender.links.get(receiver.id)!.seal(packScalars(row));
        const arrived = this.network(sender.id, receiver.id, packet);
        return unpackScalars(receiver.links.get(sender.id)!.open(arrived), row.length);
      }),
    );
  }

  /** One round of messages, however many products are in it (Ben-Or, Goldwasser, Wigderson). */
  multiply(pairs: [number, number][]) {
    this.multiplications += pairs.length;
    const first = this.banks[0].wires.length;
    const arrived = this.#exchange(this.banks.map((bank) => bank.reshareProducts(pairs)));
    this.banks.forEach((bank) => bank.foldProducts(arrived[bank.id]));
    return pairs.map((_, i) => first + i);
  }

  /** Adds three fresh sharings of zero, so the opened shares carry nothing but the answer. */
  refresh(wire: number) {
    const arrived = this.#exchange(this.banks.map(() => split(0n).map((s) => [s])));
    this.banks.forEach((bank) => {
      bank.wires.push(arrived[bank.id].reduce((sum, [s]) => add(sum, s), bank.wires[wire]));
    });
    return this.banks[0].wires.length - 1;
  }

  /** Full adders side by side: a + b + c = sum + 2 * carry. */
  addBits(rows: [number, number, number][]) {
    const both = this.multiply(rows.map(([a, b]) => [a, b]));
    const either = rows.map(([a, b], i) => this.linear([[ONE, a], [ONE, b], [MINUS_TWO, both[i]]]));
    const third = this.multiply(rows.map(([, , c], i) => [either[i], c]));
    return rows.map(([, , c], i) => ({
      sum: this.linear([[ONE, either[i]], [ONE, c], [MINUS_TWO, third[i]]]),
      carry: this.linear([[ONE, both[i]], [ONE, third[i]]]),
    }));
  }

  addTwoBits(a: number, b: number) {
    const [both] = this.multiply([[a, b]]);
    return { sum: this.linear([[ONE, a], [ONE, b], [MINUS_TWO, both]]), carry: both };
  }

  /** Bits of a + b + c, lowest first. */
  addNumbers(a: number[], b: number[], c: number[]) {
    const columns = this.addBits(a.map((_, i) => [a[i], b[i], c[i]]));
    const out = [columns[0].sum];
    let carry: number | null = null;
    for (let i = 1; i <= columns.length; i++) {
      const above = columns[i - 1].carry;
      const here = i < columns.length ? columns[i].sum : null;
      const inputs = [here, above, carry].filter((w): w is number => w !== null);
      const step: { sum: number; carry: number | null } =
        inputs.length === 3
          ? this.addBits([inputs as [number, number, number]])[0]
          : inputs.length === 2
            ? this.addTwoBits(inputs[0], inputs[1])
            : { sum: inputs[0], carry: null };
      out.push(step.sum);
      carry = step.carry;
    }
    if (carry !== null) out.push(carry);
    return out;
  }

  /** One shared bit: is the shared number at or above a public limit? */
  atLeast(bits: number[], limit: number) {
    if (!Number.isInteger(limit) || limit < 1 || limit >= 2 ** bits.length) throw new RangeError("limit out of range");
    let result: number | null = null; // null stands for the public value 1
    bits.forEach((bit, i) => {
      if ((limit >> i) & 1) result = result === null ? bit : this.multiply([[bit, result]])[0];
      else if (result !== null) {
        const [both] = this.multiply([[bit, result]]);
        result = this.linear([[ONE, bit], [ONE, result], [MINUS, both]]);
      }
    });
    return result!;
  }
}
