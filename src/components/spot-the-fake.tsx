"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Flashlight, RefreshCw } from "lucide-react";
import { Rosette } from "./rosette";
import { prefersReduced, useInView } from "./use-in-view";

/** Two families of engraved lines. Their crossings make the security pattern. */
const wave = (y: number, phase: number) =>
  Array.from({ length: 57 }, (_, i) => {
    const x = i * 10;
    const v = y + 5.5 * Math.sin(x / 27 + phase) + 2.2 * Math.sin(x / 10 + phase * 2);
    return `${i ? "L" : "M"}${x} ${v.toFixed(1)}`;
  }).join("");

const weave = [
  Array.from({ length: 21 }, (_, i) => wave(-6 + i * 12, i * 0.5)).join(""),
  Array.from({ length: 21 }, (_, i) => wave(-2 + i * 12, 2.4 - i * 0.42)).join(""),
];

const cheques = [
  { payee: "Asha Textiles", words: "Forty-two thousand five hundred", amount: "42,500", number: "004217" },
  { payee: "Noor Stationers", words: "Seventy-eight thousand", amount: "78,000", number: "006318" },
];

type Field = "amount" | "date";

const patches: Record<Field, { x: number; y: number; w: number; h: number; tag: [number, number]; lead: string }> = {
  amount: { x: 420, y: 110, w: 18, h: 34, tag: [392, 66], lead: "M429 92V107" },
  date: { x: 513, y: 32, w: 17, h: 25, tag: [426, 70], lead: "M521.500 70V61" },
};

const rounds: { fake: number; field: Field; why: string }[] = [
  { fake: 1, field: "amount", why: "The printed lines break behind the 7, because that digit was pasted in." },
  { fake: 0, field: "date", why: "The printed lines break behind the last digit of the date, because it was pasted in." },
];

function Cheque({ data, field, uv, found }: { data: (typeof cheques)[number]; field?: Field; uv?: boolean; found?: boolean }) {
  const patch = field && patches[field];
  return (
    <svg viewBox="0 0 560 232" className={uv ? "cheque cheque-uv" : "cheque"} aria-hidden>
      <rect width="560" height="232" className="cheque-paper" />
      <path d={weave[0]} className="cheque-weave" />
      <path d={weave[1]} className="cheque-weave" data-second />
      {patch && (
        <g data-patch>
          <rect x={patch.x} y={patch.y} width={patch.w} height={patch.h} className="cheque-paper" />
          <svg x={patch.x} y={patch.y} width={patch.w} height={patch.h} viewBox={`${patch.x + 31} ${patch.y + 7} ${patch.w} ${patch.h}`}>
            <path d={weave[0]} className="cheque-weave" />
            <path d={weave[1]} className="cheque-weave" data-second />
          </svg>
        </g>
      )}
      <text x="24" y="44" className="cheque-bank">Specimen Bank</text>
      <text x="512" y="52" textAnchor="end" className="cheque-date">12 / 10 / 202</text>
      <text x="513.500" y="52" className="cheque-date" data-pasted={field === "date" || undefined}>6</text>
      <text x="24" y="98" className="cheque-label">Pay</text>
      <text x="62" y="98" className="cheque-payee">{data.payee}</text>
      <path d="M24 107H362M24 148H362M392 200H536" className="cheque-rule" />
      <text x="24" y="139" className="cheque-words">{data.words} rupees</text>
      <rect x="392" y="106" width="144" height="42" className="cheque-box" />
      <text x="399" y="135" className="cheque-amount">₹</text>
      <text x="421.500" y="135" className="cheque-amount" data-pasted={field === "amount" || undefined}>{data.amount[0]}</text>
      <text x="437" y="135" className="cheque-amount">{data.amount.slice(1)}</text>
      <path className="cheque-sign" d="M410 192c12-22 20-24 21-14s-11 19-5 17 16-20 21-18-5 16 1 14 11-13 16-12-1 11 5 10 14-11 21-10 2 9 10 7 17-6 30-11" />
      <text x="24" y="212" className="cheque-code">{`"${data.number}"  500063000:`}</text>
      {found && patch && (
        <g className="cheque-found">
          <rect x={patch.x - 2} y={patch.y - 2} width={patch.w + 4} height={patch.h + 4} rx="3" />
          <path d={patch.lead} />
          <rect x={patch.tag[0]} y={patch.tag[1]} width="112" height="26" rx="3" data-tag />
          <text x={patch.tag[0] + 56} y={patch.tag[1] + 18} textAnchor="middle">Pasted digit</text>
        </g>
      )}
    </svg>
  );
}

/** Seconds before the lamp finds the fake on its own. */
const WAIT = 5200;

export function SpotTheFake() {
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<"right" | "wrong" | "shown" | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const inView = useInView(stage);
  const { fake, field, why } = rounds[round];

  // The lamp wanders over both cheques, then stops on the pasted digit.
  useEffect(() => {
    const el = stage.current;
    if (!el || !inView) return;
    const place = (x: number, y: number) => {
      el.style.setProperty("--lx", `${x}%`);
      el.style.setProperty("--ly", `${y}%`);
    };
    const box = el.getBoundingClientRect();
    const spot = el.querySelector("[data-patch]")!.getBoundingClientRect();
    const target = [
      ((spot.left + spot.width / 2 - box.left) / box.width) * 100,
      ((spot.top + spot.height / 2 - box.top) / box.height) * 100,
    ];
    if (result) return;
    const reduced = prefersReduced();
    const route = [[8, 30], [64, 14], [30, 46], [22, 82], target];
    let spent = 0;
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      if (!held.current) {
        // Real time, so a slow graphics card does not hold the answer back.
        spent += Math.min(now - last, 400);
        const at = Math.min(spent / WAIT, 1) * (route.length - 1);
        const i = Math.min(Math.floor(at), route.length - 2);
        const k = at - i;
        const ease = k * k * (3 - 2 * k);
        if (!reduced) place(route[i][0] + (route[i + 1][0] - route[i][0]) * ease, route[i][1] + (route[i + 1][1] - route[i][1]) * ease);
        if (spent >= WAIT) {
          setResult("shown");
          return;
        }
      }
      last = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, result, round]);

  const moveLamp = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    held.current = true;
    e.currentTarget.style.setProperty("--lx", `${((e.clientX - box.left) / box.width) * 100}%`);
    e.currentTarget.style.setProperty("--ly", `${((e.clientY - box.top) / box.height) * 100}%`);
  };

  const title = { right: "Well spotted.", wrong: "That one is genuine.", shown: "Found it." };

  return (
    <div className="desk">
      <Rosette />
      <div className="spot">
        <div className="spot-ask" aria-live="polite">
          <p>{result ? title[result] : "One cheque was altered. Which one?"}</p>
          <span>{result ? why : "Tap it, or search with the lamp."}</span>
        </div>
        <div
          ref={stage}
          className="spot-stage"
          data-done={Boolean(result)}
          onPointerMove={moveLamp}
          onPointerLeave={() => {
            held.current = false;
          }}
        >
          {[false, true].map((uv) => (
            <div key={String(uv)} className={uv ? "spot-layer spot-uv" : "spot-layer"} aria-hidden={uv || undefined}>
              {cheques.map((c, i) => {
                const face = <Cheque data={c} field={i === fake ? field : undefined} uv={uv} found={!uv && Boolean(result)} />;
                return uv ? (
                  <div key={c.number}>{face}</div>
                ) : (
                  <button
                    key={c.number}
                    type="button"
                    aria-label={`Cheque to ${c.payee} for ₹${c.amount}`}
                    data-verdict={result ? (i === fake ? "altered" : "genuine") : undefined}
                    onClick={() => !result && setResult(i === fake ? "right" : "wrong")}
                  >
                    {face}
                    {result && <b>{i === fake ? "Altered" : "Genuine"}</b>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="spot-foot">
          {result ? (
            <button
              type="button"
              className="btn btn-small"
              onClick={() => {
                held.current = false;
                setRound((r) => (r + 1) % rounds.length);
                setResult(null);
              }}
            >
              <RefreshCw size={14} />
              Try another
            </button>
          ) : (
            <button type="button" className="btn btn-small" onClick={() => setResult("shown")}>
              <Flashlight size={15} />
              Show me
            </button>
          )}
          <span>Drawn for this page, with invented names.</span>
        </div>
      </div>
    </div>
  );
}
