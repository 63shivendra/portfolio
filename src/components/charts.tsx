"use client";

import { useRef, useState } from "react";
import { docroiBenchmark, federatedShift, latencyBars } from "@/content/site";
import { useInView } from "./use-in-view";

const W = 560;
const H = 340;
const pad = { l: 44, r: 20, t: 16, b: 44 };
const sx = (v: number) => pad.l + (v / 160) * (W - pad.l - pad.r);
const sy = (v: number) => H - pad.b - ((v - 40) / 50) * (H - pad.t - pad.b);

/** Labels that would run into a neighbour or the edge go on the left or below. */
const placement: Record<string, { dx: number; dy: number; anchor: "start" | "end" | "middle" }> = {
  "DocROI-Former-QDCT": { dx: 0, dy: 26, anchor: "middle" },
  FFDN: { dx: -12, dy: 4, anchor: "end" },
  "ADCD-Net": { dx: 0, dy: -13, anchor: "middle" },
  "MVSS-Net": { dx: -12, dy: 4, anchor: "end" },
  "CAT-Net + CLTD": { dx: 0, dy: 22, anchor: "middle" },
};

export function BenchmarkChart() {
  const [active, setActive] = useState<string | null>(null);
  const item = docroiBenchmark.find((d) => d.name === active);

  return (
    <figure className="chart">
      <figcaption>
        <b>Accuracy against model size</b>
        <span>Mean pixel F1 (%) over three DocTamper test sets, by parameters in millions</span>
      </figcaption>
      <div className="chart-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Scatter plot of mean F1 against parameters for seven tamper detection models. The table below has every value.">
          {[40, 50, 60, 70, 80, 90].map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={W - pad.r} y1={sy(v)} y2={sy(v)} className="grid" />
              <text x={pad.l - 10} y={sy(v) + 4} textAnchor="end" className="tick">{v}</text>
            </g>
          ))}
          {[0, 40, 80, 120, 160].map((v) => (
            <text key={v} x={sx(v)} y={H - pad.b + 20} textAnchor="middle" className="tick">{v}M</text>
          ))}
          {docroiBenchmark.map((d) => {
            const at = placement[d.name] ?? { dx: 12, dy: 4, anchor: "start" as const };
            return (
              <g key={d.name} data-own={d.own || undefined} data-active={active === d.name || undefined}>
                <circle cx={sx(d.params)} cy={sy(d.mean)} r={d.own ? 8 : 5.5} className="dot" />
                <text x={sx(d.params) + at.dx} y={sy(d.mean) + at.dy} textAnchor={at.anchor} className="dot-label">{d.name}</text>
                <circle
                  cx={sx(d.params)}
                  cy={sy(d.mean)}
                  r="18"
                  className="hit"
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.name}, ${d.params} million parameters, mean F1 ${d.mean}`}
                  onPointerEnter={() => setActive(d.name)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(d.name)}
                  onBlur={() => setActive(null)}
                />
              </g>
            );
          })}
        </svg>
        {item && (
          <div
            className="tip"
            data-flip={item.params > 90 || undefined}
            style={{ left: `${(sx(item.params) / W) * 100}%`, top: `${(sy(item.mean) / H) * 100}%` }}
          >
            <b>{item.name}</b>
            <span>{item.venue}, {item.params}M parameters</span>
            <span>F1 {item.f1.join(" / ")}</span>
          </div>
        )}
      </div>
      <details>
        <summary>Show the numbers</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col">Params</th>
                <th scope="col">Test</th>
                <th scope="col">FCD</th>
                <th scope="col">SCD</th>
                <th scope="col">Mean</th>
              </tr>
            </thead>
            <tbody>
              {docroiBenchmark.map((d) => (
                <tr key={d.name} data-own={d.own || undefined}>
                  <th scope="row">{d.name}</th>
                  <td>{d.params}M</td>
                  {d.f1.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                  <td>{d.mean}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>F1 (%) under the official DTD protocol. Baseline values come from the ADCD-Net and FFDN papers.</p>
      </details>
    </figure>
  );
}

export function LatencyBars() {
  const max = Math.max(...latencyBars.map((b) => b.value));
  return (
    <figure className="chart">
      <figcaption>
        <b>P95 query latency</b>
        <span>Milliseconds on 100,000 documents, lower is better</span>
      </figcaption>
      <ul className="bars">
        {latencyBars.map((b) => (
          <li key={b.name} data-own={b.own || undefined}>
            <span>{b.name}</span>
            <div>
              <i style={{ width: `${(b.value / max) * 82}%` }} />
              <b>{b.value.toFixed(2)}</b>
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function ShiftChart() {
  return (
    <figure className="chart">
      <figcaption>
        <b>What the rebuild changed</b>
        <span>Hospital 1 model, scale 0 to 100</span>
      </figcaption>
      <ul className="shift">
        {federatedShift.map((d) => (
          <li key={d.name}>
            <span>
              {d.name} <em>({d.note})</em>
            </span>
            <div className="shift-track">
              <i style={{ left: `${d.before}%`, width: `${d.after - d.before}%` }} />
              <u style={{ left: `${d.before}%` }} />
              <s style={{ left: `${d.after}%` }} />
            </div>
            <span className="shift-values">
              {d.before} <span aria-hidden>→</span>
              <span className="sr-only">to</span> <b>{d.after}</b>
            </span>
          </li>
        ))}
      </ul>
      <p className="legend">
        <u /> First version <s /> Rebuilt version
      </p>
    </figure>
  );
}

const source = ["Ein", "Mann", "fährt", "mit", "dem", "Rad"];

/** The causal mask of the decoder: each token sees itself and what came before. */
export function CausalMask() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, "-15% 0px");
  return (
    <figure className="chart">
      <figcaption>
        <b>How the decoder reads its own output</b>
        <span>Causal mask: each German word can see only the words before it</span>
      </figcaption>
      <div ref={ref} className="mask" data-run={inView || undefined} aria-hidden>
        {source.map((word, row) => (
          <div key={word} className="mask-row" style={{ animationDelay: `${row * 0.32}s` }}>
            <span>{word}</span>
            {source.map((w, col) => (
              <i key={w} data-on={col <= row || undefined} />
            ))}
          </div>
        ))}
      </div>
    </figure>
  );
}
