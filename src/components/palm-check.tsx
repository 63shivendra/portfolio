"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { prefersReduced, useInView } from "./use-in-view";

type Pt = [number, number];

/** 21 hand landmarks, in MediaPipe order. */
const open: Pt[] = [
  [150, 316],
  [106, 290], [72, 254], [47, 219], [27, 189],
  [106, 190], [96, 134], [91, 98], [87, 64],
  [144, 176], [143, 114], [142, 74], [141, 38],
  [181, 186], [188, 128], [192, 91], [195, 57],
  [215, 209], [231, 166], [240, 137], [248, 110],
];

const bones: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

const raised: Record<number, number[]> = {
  1: [1],
  2: [1, 2],
  3: [1, 2, 3],
  4: [1, 2, 3, 4],
  5: [0, 1, 2, 3, 4],
};

function pose(count: number): Pt[] {
  const up = raised[count];
  return open.map((p, i): Pt => {
    if (i === 0) return p;
    const finger = Math.floor((i - 1) / 4);
    const joint = (i - 1) % 4;
    if (joint === 0 || up.includes(finger)) return p;
    if (finger === 0) return ([[88, 250], [112, 236], [138, 230]] as Pt[])[joint - 1];
    const [bx, by] = open[1 + finger * 4];
    return ([[bx, by - 26], [bx + 3, by - 6], [bx + 4, by + 20]] as Pt[])[joint - 1];
  });
}

const randomCounts = () => {
  const pool = [1, 2, 3, 4];
  const out: number[] = [];
  while (out.length < 3) out.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
  return out;
};

export function PalmCheck() {
  const svg = useRef<SVGSVGElement>(null);
  const inView = useInView(svg);
  const [prompts, setPrompts] = useState([2, 4, 1]);
  const [step, setStep] = useState(0);
  const points = useRef<Pt[]>(open);

  const done = step > 3;
  const count = step < 3 ? prompts[step] : 5;

  // Ease the skeleton toward the pose for the current prompt.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const target = pose(count);
    const lines = el.querySelectorAll<SVGLineElement>("[data-bone]");
    const dots = el.querySelectorAll<SVGCircleElement>("[data-joint]");
    const draw = () => {
      const p = points.current;
      bones.forEach(([a, b], i) => {
        lines[i].setAttribute("x1", String(p[a][0]));
        lines[i].setAttribute("y1", String(p[a][1]));
        lines[i].setAttribute("x2", String(p[b][0]));
        lines[i].setAttribute("y2", String(p[b][1]));
      });
      p.forEach(([x, y], i) => {
        dots[i].setAttribute("cx", String(x));
        dots[i].setAttribute("cy", String(y));
      });
    };
    if (prefersReduced()) {
      points.current = target;
      draw();
      return;
    }
    let raf = 0;
    const loop = () => {
      let moving = false;
      points.current = points.current.map(([x, y], i): Pt => {
        const dx = target[i][0] - x;
        const dy = target[i][1] - y;
        if (Math.abs(dx) + Math.abs(dy) > 0.3) moving = true;
        return [x + dx * 0.14, y + dy * 0.14];
      });
      draw();
      if (moving) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [count]);

  useEffect(() => {
    if (!inView || done) return;
    const timer = setTimeout(() => setStep((s) => s + 1), 1500);
    return () => clearTimeout(timer);
  }, [inView, step, done]);

  const label = done
    ? "Live hand confirmed"
    : step === 3
      ? "Now open your palm"
      : `Show ${count} ${count === 1 ? "finger" : "fingers"}`;

  return (
    <div className="palm">
      <svg ref={svg} viewBox="0 0 276 344" role="img" aria-label="Animated hand skeleton answering a random finger-count challenge" data-done={done || undefined}>
        <path className="palm-crease" d="M104 232c26-18 66-20 104-2M98 252c34-12 60 0 78 40M112 214c-8 34 8 62 30 82" />
        {bones.map(([a, b], i) => (
          <line key={i} data-bone x1={open[a][0]} y1={open[a][1]} x2={open[b][0]} y2={open[b][1]} />
        ))}
        {open.map(([x, y], i) => (
          <circle key={i} data-joint cx={x} cy={y} r="4.6" />
        ))}
      </svg>
      <div className="palm-status">
        <p aria-live="off">{label}</p>
        <ol aria-hidden>
          {[...prompts, 5].map((n, i) => (
            <li key={i} data-state={i < step ? "ok" : i === step ? "now" : "next"}>
              {n === 5 ? "Open" : n}
            </li>
          ))}
        </ol>
        <button
          type="button"
          className="btn btn-small"
          onClick={() => {
            setPrompts(randomCounts());
            setStep(0);
          }}
        >
          <RefreshCw size={14} />
          New challenge
        </button>
      </div>
    </div>
  );
}
