"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReduced, useInView } from "./use-in-view";

type Point = [number, number];

const nodes: Record<string, Point> = {
  // round trip
  c0: [112, 112], c1: [212, 66], c2: [284, 142], c3: [232, 236], c4: [122, 222],
  // fan-in
  f0: [572, 338], f1: [452, 398], f2: [530, 432], f3: [626, 426], f4: [684, 352], f5: [664, 268], f6: [470, 306],
  // scatter-gather
  s0: [392, 110], s1: [492, 32], s2: [498, 84], s3: [498, 138], s4: [492, 192], t0: [604, 112],
  // everyday accounts
  n0: [44, 306], n1: [128, 338], n2: [216, 330], n3: [58, 412], n4: [152, 428], n5: [262, 404], n6: [336, 352],
  n7: [352, 252], n8: [412, 218], n9: [370, 432], n10: [330, 40], n11: [40, 46], n12: [686, 50], n13: [690, 176], n14: [600, 212],
};

type PatternId = "cycle" | "fan" | "scatter";
type Edge = { from: string; to: string; pattern?: PatternId };

const ring = (ids: string[]): Edge[] =>
  ids.map((from, i) => ({ from, to: ids[(i + 1) % ids.length], pattern: "cycle" }));

const edges: Edge[] = [
  ...ring(["c0", "c1", "c2", "c3", "c4"]),
  ...["f1", "f2", "f3", "f4", "f5", "f6"].map((from): Edge => ({ from, to: "f0", pattern: "fan" })),
  ...["s1", "s2", "s3", "s4"].flatMap((mid): Edge[] => [
    { from: "s0", to: mid, pattern: "scatter" },
    { from: mid, to: "t0", pattern: "scatter" },
  ]),
  ...(
    [
      ["n11", "c0"], ["n0", "c4"], ["n0", "n1"], ["n1", "n2"], ["n3", "n1"], ["n3", "n4"], ["n4", "n2"], ["n2", "n6"],
      ["n5", "n4"], ["n5", "n6"], ["n6", "n7"], ["n7", "c2"], ["n8", "n7"], ["s4", "n8"], ["n9", "n5"], ["n9", "f1"],
      ["n6", "f6"], ["n10", "s0"], ["c1", "n10"], ["t0", "n12"], ["n12", "n13"], ["n13", "n14"], ["n14", "s4"],
      ["n14", "f5"], ["n13", "f5"], ["c3", "n2"], ["n8", "f6"],
    ] as const
  ).map(([from, to]): Edge => ({ from, to })),
];

const patterns: { id: PatternId | "all"; label: string; title: string; body: string }[] = [
  {
    id: "all",
    label: "All payments",
    title: "Row by row, everything looks normal",
    body: "Each dot is an account and each moving point is a transfer. Three laundering patterns are hidden in this traffic. Pick one to expose it.",
  },
  {
    id: "cycle",
    label: "Round trip",
    title: "The money comes home",
    body: "Five accounts pass funds along until they return to the first. No single transfer is suspicious, but the closed loop is.",
  },
  {
    id: "fan",
    label: "Collector",
    title: "Many small sources, one account",
    body: "Several accounts feed a single collector. The signal is the shape around that account, not the size of any payment.",
  },
  {
    id: "scatter",
    label: "Split and merge",
    title: "One sum, split and rejoined",
    body: "Funds leave one account through four go-betweens and meet again at another. It takes a two-step view of the graph to see it.",
  },
];

function edgePath({ from, to }: Edge) {
  const [x1, y1] = nodes[from];
  const [x2, y2] = nodes[to];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const gap = 11;
  const bend = len * 0.08;
  const mx = (x1 + x2) / 2 - uy * bend;
  const my = (y1 + y2) / 2 + ux * bend;
  return `M${(x1 + ux * gap).toFixed(1)} ${(y1 + uy * gap).toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 - ux * gap).toFixed(1)} ${(y2 - uy * gap).toFixed(1)}`;
}

const paths = edges.map(edgePath);

export function AmlGraph() {
  const [active, setActive] = useState<PatternId | "all">("cycle");
  const [picked, setPicked] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const inView = useInView(svg);
  const current = patterns.find((p) => p.id === active)!;

  useEffect(() => {
    if (inView) svg.current?.unpauseAnimations();
    else svg.current?.pauseAnimations();
  }, [inView]);

  useEffect(() => {
    if (!inView || picked || prefersReduced()) return;
    const tour: PatternId[] = ["cycle", "fan", "scatter"];
    const timer = setInterval(() => setActive((a) => tour[(tour.indexOf(a as PatternId) + 1) % tour.length]), 4200);
    return () => clearInterval(timer);
  }, [inView, picked]);

  const hot = new Set(
    edges.filter((e) => e.pattern === active).flatMap((e) => [e.from, e.to]),
  );

  return (
    <div className="aml">
      <svg
        ref={svg}
        viewBox="14 6 700 446"
        role="img"
        aria-label={`Simulated payment network. ${current.title}. ${current.body}`}
        data-active={active}
      >
        <defs>
          <marker id="arrow" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0.8 7.4 4 0 7.2z" className="aml-arrow" />
          </marker>
        </defs>
        {edges.map((e, i) => {
          const on = e.pattern === active;
          return (
            <path
              key={i}
              d={paths[i]}
              className="aml-edge"
              data-on={on || undefined}
              markerEnd={on ? "url(#arrow)" : undefined}
            />
          );
        })}
        {edges.map((e, i) => (
          <circle key={i} r="2.6" className="aml-pulse" data-on={e.pattern === active || undefined}>
            <animateMotion
              dur={`${(2.4 + (i % 5) * 0.55).toFixed(2)}s`}
              begin={`${(-(i * 0.73) % 4).toFixed(2)}s`}
              repeatCount="indefinite"
              path={paths[i]}
            />
          </circle>
        ))}
        {Object.entries(nodes).map(([id, [x, y]]) => (
          <circle key={id} cx={x} cy={y} r={hot.has(id) ? 8 : 6} className="aml-node" data-on={hot.has(id) || undefined} />
        ))}
      </svg>
      <div className="aml-side">
        <div className="chips" role="group" aria-label="Laundering pattern">
          {patterns.map((p) => (
            <button key={p.id} type="button" aria-pressed={active === p.id} onClick={() => {
                setPicked(true);
                setActive(p.id);
              }}>
              {p.label}
            </button>
          ))}
        </div>
        <div aria-live={picked ? "polite" : "off"} className="aml-copy">
          <h4>{current.title}</h4>
          <p>{current.body}</p>
        </div>
      </div>
    </div>
  );
}
