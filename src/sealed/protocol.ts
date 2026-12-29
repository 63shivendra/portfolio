import { sha256 } from "@noble/hashes/sha2.js";
import { randomBytes } from "@noble/hashes/utils.js";
import { Bank, BITS, MAX_AMOUNT } from "./bank.ts";
import { Circuit, type Network } from "./circuit.ts";
import { acceptLink, startLink } from "./link.ts";
import { add, encode, packScalars, unpackScalars } from "./math.ts";
import { open } from "./shamir.ts";

export { BITS, MAX_AMOUNT };

export const steps = ["connect", "seal", "check", "compute", "open"] as const;
export type Step = (typeof steps)[number];

/** Three ways to attack a run. Bank B is the dishonest one, except for the wire attack. */
export type Attack = "negative amount" | "changed message" | "false answer";

export type Outcome = {
  /** Null when the banks stopped before learning anything. */
  overLimit: boolean | null;
  stopped: { step: Step; attack: "signature" | "proof" | "share" | "message" | "answer" } | null;
  /** What each bank received about the others: one share for each hidden bit. */
  seen: { from: number; shares: bigint[] }[][];
  milliseconds: number;
  /** Encrypted packets sent between banks after the links are up. */
  messages: number;
  multiplications: number;
};

type Options = {
  amounts: [number, number, number];
  limit: number;
  attack?: Attack;
  /** Called before each step. Time spent waiting here is not counted. */
  onStep?: (step: Step) => void | Promise<void>;
};

const pairs = [[0, 1], [0, 2], [1, 2]] as const;

/** Gives every pair of banks an encrypted, signed link. */
export function connect(banks: Bank[], session: Uint8Array) {
  for (const [a, b] of pairs) {
    const { offer, finish } = startLink(session, banks[a].identity, banks[b].peer);
    const { reply, link } = acceptLink(session, banks[b].identity, banks[a].peer, offer);
    banks[a].links.set(b, finish(reply));
    banks[b].links.set(a, link);
  }
}

/** The shared calculation: is the total of the three hidden amounts at or above the limit? */
export function compareTotal(circuit: Circuit, limit: number) {
  const bitsOf = (bank: number) => Array.from({ length: BITS }, (_, i) => bank * BITS + i);
  const total = circuit.addNumbers(bitsOf(0), bitsOf(1), bitsOf(2));
  return circuit.refresh(circuit.atLeast(total, limit));
}

export async function run({ amounts, limit, attack, onStep }: Options): Promise<Outcome> {
  const outcome: Outcome = {
    overLimit: null, stopped: null, seen: [[], [], []], milliseconds: 0, messages: 0, multiplications: 0,
  };
  let clock = 0;
  const begin = async (step: Step) => {
    if (clock) outcome.milliseconds += performance.now() - clock;
    await onStep?.(step);
    clock = performance.now();
  };
  /** Lets the page draw a frame between heavy pieces of work. */
  const breathe = async () => {
    outcome.milliseconds += performance.now() - clock;
    await new Promise((done) => setTimeout(done));
    clock = performance.now();
  };
  const finish = (stopped: Outcome["stopped"] = null) => {
    outcome.milliseconds += performance.now() - clock;
    outcome.stopped = stopped;
    return outcome;
  };
  const network: Network = (_from, _to, packet) => {
    outcome.messages++;
    return packet;
  };

  await begin("connect");
  const banks = amounts.map((amount, id) => new Bank(id, amount));
  // Every bank adds randomness, so no bank can force an old session to repeat.
  const session = sha256(encode("session", limit, ...banks.flatMap((b) => [randomBytes(32), b.identity.publicKey])));
  connect(banks, session);

  await begin("seal");
  const dealt: ReturnType<Bank["sealAmount"]>[] = [];
  for (const bank of banks) {
    dealt.push(bank.sealAmount(session, attack === "negative amount" && bank.id === 1));
    await breathe();
  }

  await begin("check");
  for (const dealer of banks) {
    for (const bank of banks) {
      if (bank === dealer) continue;
      const packet = network(dealer.id, bank.id, dealer.links.get(bank.id)!.seal(dealt[dealer.id].packets[bank.id]));
      if (attack === "changed message" && dealer.id === 0 && bank.id === 2) packet[40] ^= 1;
      let shares: Uint8Array;
      try {
        shares = bank.links.get(dealer.id)!.open(packet);
      } catch {
        return finish({ step: "check", attack: "message" });
      }
      const problem = bank.checkAmount(session, dealer.peer, dealt[dealer.id].sealed, shares);
      if (problem) return finish({ step: "check", attack: problem });
      outcome.seen[bank.id].push({ from: dealer.id, shares: bank.wires.slice(dealer.id * BITS, (dealer.id + 1) * BITS) });
      await breathe();
    }
  }

  await begin("compute");
  const circuit = new Circuit(banks, network);
  const answer = compareTotal(circuit, limit);
  outcome.multiplications = circuit.multiplications;

  await begin("open");
  const announced = banks.map((bank) => bank.wires[answer]);
  // Bank B tries to flip the answer by shifting the share it announces.
  if (attack === "false answer") announced[1] = add(announced[1], 1n);
  for (const receiver of banks) {
    const heard = banks.map((sender) => {
      if (sender === receiver) return announced[sender.id];
      const packet = network(sender.id, receiver.id, sender.links.get(receiver.id)!.seal(packScalars([announced[sender.id]])));
      return unpackScalars(receiver.links.get(sender.id)!.open(packet), 1)[0];
    });
    const value = open(heard);
    if (value !== 0n && value !== 1n) {
      outcome.overLimit = null;
      return finish({ step: "open", attack: "answer" });
    }
    outcome.overLimit = value === 1n;
  }
  return finish();
}
