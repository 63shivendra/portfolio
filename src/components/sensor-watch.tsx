"use client";

import { useState } from "react";

const N = 72;
const START = 40;
const W = 480;
const H = 96;

/** Valve and flow follow each other until the attack starts. All values are invented. */
const valve = (t: number) => 0.5 + 0.25 * Math.sin(t * 0.3) + 0.04 * Math.sin(t * 1.3);
const flow = (t: number) => 0.5 + 0.25 * Math.sin(t * 0.3 - 0.35) + 0.03 * Math.sin(t * 1.7);

const cases = [
  {
    id: "normal",
    label: "Normal",
    flow,
    alone: false,
    together: false,
    note: "The valve opens, the water flows. Both readings rise and fall together.",
  },
  {
    id: "loud",
    label: "Obvious attack",
    flow: (t: number) => Math.min(1.1, flow(t) + 0.5 * Math.min(1, Math.max(0, (t - START) / 5))),
    alone: true,
    together: true,
    note: "The flow leaves its normal range. Watching that one sensor is enough.",
  },
  {
    id: "stealthy",
    label: "Stealthy attack",
    flow: (t: number) => {
      const k = Math.min(1, Math.max(0, (t - START) / 6));
      return flow(t) * (1 - k) + (1 - flow(t)) * k;
    },
    alone: false,
    together: true,
    note: "Both readings stay in range, but the flow now falls when the valve opens. Only the relation between them is wrong.",
  },
] as const;

const line = (f: (t: number) => number, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => {
    const t = from + i;
    return `${i ? "L" : "M"}${((t / (N - 1)) * W).toFixed(1)} ${(H - f(t) * H).toFixed(1)}`;
  }).join("");

function Trace({ name, f, attacked }: { name: string; f: (t: number) => number; attacked: boolean }) {
  return (
    <div className="trace">
      <span>{name}</span>
      <svg viewBox={`0 -14 ${W} ${H + 18}`} aria-hidden>
        <rect x="0" y={H * 0.14} width={W} height={H * 0.72} />
        <path d={line(f, 0, attacked ? START : N - 1)} pathLength={1} />
        {attacked && <path data-attack d={line(f, START, N - 1)} pathLength={1} />}
      </svg>
    </div>
  );
}

export function SensorWatch() {
  const [id, setId] = useState<(typeof cases)[number]["id"]>("stealthy");
  const now = cases.find((c) => c.id === id)!;

  return (
    <figure className="sensors">
      <div className="filters" role="group" aria-label="Choose what happens">
        {cases.map((c) => (
          <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setId(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      <div key={id}>
        <Trace name="Valve opening" f={valve} attacked={false} />
        <Trace name="Water flow" f={now.flow} attacked={id !== "normal"} />
      </div>
      <div aria-live="polite">
        <p>{now.note}</p>
        <dl>
          <div data-alarm={now.alone}>
            <dt>Each sensor alone</dt>
            <dd>{now.alone ? "Alarm" : "Quiet"}</dd>
          </div>
          <div data-alarm={now.together}>
            <dt>Sensors together</dt>
            <dd>{now.together ? "Alarm" : "Quiet"}</dd>
          </div>
        </dl>
      </div>
      <figcaption>
        Shaded: normal range. This is the idea, drawn with invented data. Whether the trained models manage it is what the
        project will test.
      </figcaption>
    </figure>
  );
}
