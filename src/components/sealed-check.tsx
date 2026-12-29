"use client";

import { useRef, useState } from "react";
import { Check, Play, RotateCcw, ShieldAlert } from "lucide-react";
import type { Attack, Outcome, Step } from "@/sealed/protocol";
import { FlatRosette } from "./flat-rosette";
import { prefersReduced } from "./use-in-view";

/** Amounts are in thousands of rupees. The limit is Rs 10 lakh. */
const LIMIT = 1000;
const banks = ["Bank A", "Bank B", "Bank C"];

const lakh = (thousands: number) => `₹${(thousands / 100).toFixed(2).replace(/\.?0+$/, "")} lakh`;

const progress: { id: Step; label: string; note: string }[] = [
  { id: "connect", label: "Connect", note: "Each pair of banks sets up an encrypted, signed link." },
  { id: "seal", label: "Split", note: "Each amount becomes random-looking shares, one per bank." },
  { id: "check", label: "Check", note: "Banks check each other’s proofs that the hidden amounts are valid." },
  { id: "compute", label: "Calculate", note: "The banks add and compare using shares only." },
  { id: "open", label: "Open", note: "One answer is rebuilt: yes or no." },
];

const attacks: { id: Attack | "none"; label: string }[] = [
  { id: "none", label: "Everyone is honest" },
  { id: "negative amount", label: "Bank B enters a negative amount" },
  { id: "changed message", label: "Someone changes a message" },
  { id: "false answer", label: "Bank B lies about the answer" },
];

const caught: Record<string, { title: string; body: string }> = {
  proof: {
    title: "Stopped: Bank B’s amount is not valid",
    body: "Bank B sealed a negative number to pull the total down. Its zero-knowledge proof fails, so the other banks refuse it.",
  },
  message: {
    title: "Stopped: a message was changed",
    body: "One bit was flipped between Bank A and Bank C. The encryption notices, so Bank C refuses the message.",
  },
  answer: {
    title: "Stopped: the shares don’t agree",
    body: "The three announced shares must lie on one line. One doesn’t, so the banks know somebody lied and discard the answer.",
  },
};

const corners = [[230, 58], [66, 300], [394, 300]];
const edges = [[0, 1], [1, 2], [2, 0]];

const shorten = (share: bigint) => share.toString(16).padStart(64, "0").slice(0, 10);

export function SealedCheck() {
  const [amounts, setAmounts] = useState<[number, number, number]>([420, 380, 260]);
  const [attack, setAttack] = useState<Attack | "none">("none");
  const [step, setStep] = useState<Step | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [failed, setFailed] = useState(false);
  const running = step !== null;
  const lastStep = useRef(0);
  const stage = useRef<HTMLDivElement>(null);

  const clear = () => {
    setOutcome(null);
    setFailed(false);
  };

  const start = async () => {
    clear();
    setStep("connect");
    stage.current?.scrollIntoView({ block: "nearest" });
    lastStep.current = 0;
    try {
      const { run } = await import("@/sealed/protocol");
      const pace = prefersReduced() ? 0 : 850;
      const result = await run({
        amounts,
        limit: LIMIT,
        attack: attack === "none" ? undefined : attack,
        onStep: async (next) => {
          // Hold each step long enough to read. This wait is not part of the measured time.
          const rest = lastStep.current ? pace - (performance.now() - lastStep.current) : 0;
          if (rest > 0) await new Promise((done) => setTimeout(done, rest));
          lastStep.current = performance.now();
          setStep(next);
          await new Promise((done) => setTimeout(done, 30));
        },
      });
      const rest = pace - (performance.now() - lastStep.current);
      if (rest > 0) await new Promise((done) => setTimeout(done, rest));
      setOutcome(result);
    } catch {
      setFailed(true);
    } finally {
      setStep(null);
    }
  };

  const at = progress.findIndex((p) => p.id === (step ?? outcome?.stopped?.step));
  const verdict = outcome?.stopped ? "stopped" : outcome ? (outcome.overLimit ? "over" : "under") : running ? "busy" : "idle";
  const problem = outcome?.stopped && (caught[outcome.stopped.attack] ?? caught.message);

  return (
    <div className="sealed" data-verdict={verdict}>
      <div className="sealed-top">
        <form
          className="sealed-inputs"
          onSubmit={(e) => {
            e.preventDefault();
            start();
          }}
        >
          <fieldset disabled={running}>
            <legend>One customer’s cash deposits</legend>
            {banks.map((name, i) => (
              <label key={name} className="sealed-bank">
                <b>{name}</b>
                <output>{lakh(amounts[i])}</output>
                <input
                  type="range"
                  min={0}
                  max={990}
                  step={10}
                  value={amounts[i]}
                  aria-valuetext={lakh(amounts[i])}
                  onChange={(e) => {
                    const next = [...amounts] as [number, number, number];
                    next[i] = Number(e.target.value);
                    setAmounts(next);
                    clear();
                  }}
                />
              </label>
            ))}
            <p>Every deposit is under the ₹10 lakh limit. You can see all three. Each bank sees only its own.</p>
          </fieldset>
          <fieldset disabled={running} className="sealed-attacks">
            <legend>Try to cheat</legend>
            {attacks.map((a) => (
              <label key={a.id}>
                <input
                  type="radio"
                  name="attack"
                  checked={attack === a.id}
                  onChange={() => {
                    setAttack(a.id);
                    clear();
                  }}
                />
                {a.label}
              </label>
            ))}
          </fieldset>
          <button className="btn btn-solid" type="submit" disabled={running}>
            {outcome ? <RotateCcw size={16} /> : <Play size={16} />}
            {running ? "Running" : outcome ? "Run it again" : "Ask: has the total reached the limit?"}
          </button>
        </form>

        <div className="sealed-stage" ref={stage}>
          <div className="sealed-map">
            <svg viewBox="0 0 460 360" aria-hidden>
              {edges.map(([a, b]) => (
                <line key={`${a}${b}`} x1={corners[a][0]} y1={corners[a][1]} x2={corners[b][0]} y2={corners[b][1]} />
              ))}
              {corners.map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="38" />
                  <text x={x} y={y + 9}>{"ABC"[i]}</text>
                </g>
              ))}
            </svg>
            <div className="sealed-seal">
              <FlatRosette petals={9} />
              <b>{{ idle: "?", busy: "", over: "Yes", under: "No", stopped: "Stop" }[verdict]}</b>
            </div>
          </div>

          <ol className="sealed-steps">
            {progress.map((p, i) => (
              <li
                key={p.id}
                data-state={
                  outcome && !outcome.stopped ? "ok" : at < 0 || i > at ? "next" : i < at ? "ok" : outcome ? "bad" : "now"
                }
              >
                {p.label}
              </li>
            ))}
          </ol>

          <div className="sealed-result" aria-live="polite">
            {failed ? (
              <>
                <h3>The demo could not run</h3>
                <p>Your browser may be too old for it. The code and tests are on GitHub.</p>
              </>
            ) : problem ? (
              <>
                <h3>
                  <ShieldAlert size={22} aria-hidden /> {problem.title}
                </h3>
                <p>{problem.body} No answer comes out.</p>
              </>
            ) : outcome ? (
              <>
                <h3>
                  <Check size={22} aria-hidden />
                  {outcome.overLimit ? "Yes, the total has reached ₹10 lakh" : "No, the total is under ₹10 lakh"}
                </h3>
                <p>
                  That one answer is all the banks learn. The total and the other amounts stay hidden. It took{" "}
                  {Math.round(outcome.milliseconds)} ms of computing in your browser and {outcome.messages} encrypted messages.
                </p>
              </>
            ) : running ? (
              <>
                <h3>{progress[at].label}</h3>
                <p>{progress[at].note}</p>
              </>
            ) : (
              <>
                <h3>Has the total reached ₹10 lakh?</h3>
                <p>Press the button and the three banks will find out together, without showing each other a single amount.</p>
              </>
            )}
          </div>
        </div>
      </div>

      {outcome && !outcome.stopped && (
        <div className="sealed-views">
          <h3>What each bank saw</h3>
          <ul>
            {banks.map((name, me) => (
              <li key={name}>
                <h4>{name}</h4>
                <dl>
                  {banks.map((other, i) => (
                    <div key={other}>
                      <dt>{i === me ? "Its own amount" : `From ${other}`}</dt>
                      <dd>
                        {i === me
                          ? lakh(amounts[i])
                          : outcome.seen[me]
                              .find((s) => s.from === i)!
                              .shares.slice(0, 2)
                              .map((s) => <code key={shorten(s)}>{shorten(s)}…</code>)}
                      </dd>
                    </div>
                  ))}
                  <div>
                    <dt>Limit reached?</dt>
                    <dd>{outcome.overLimit ? "Yes" : "No"}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <p>
            These are the first digits of two of the ten shares each bank receives from another. They are random: any share fits
            every possible amount, so holding it tells a bank nothing. Run it again and they all change.
          </p>
        </div>
      )}
    </div>
  );
}
