"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { FileCheck, ScanLine, Flashlight, Workflow } from "lucide-react";
import { FlatRosette } from "./flat-rosette";
import { prefersReduced, useInView } from "./use-in-view";

const stages = [
  {
    id: "extract",
    label: "Extract",
    icon: ScanLine,
    title: "Read the page where it is",
    body: "OCR and layout extraction turn the page into named fields. The design favours processing on the device, so the document itself travels as little as possible.",
    out: [
      ["Legal name", "Asha Textiles"],
      ["Registration no.", "SPC-0042-1187"],
      ["Declared turnover", "₹ 8,40,000"],
      ["Seal", "Present"],
    ],
  },
  {
    id: "detect",
    label: "Detect",
    icon: Flashlight,
    title: "Look for signs of editing",
    body: "Move the lamp over the page. Forensic checks look for traces the eye misses: a digit with a different edge, or a seal pasted in from another file.",
    out: [
      ["Turnover, first digit", "Stroke edges do not match"],
      ["Seal", "Pasted region found"],
      ["Everything else", "Consistent"],
    ],
  },
  {
    id: "reason",
    label: "Reason",
    icon: Workflow,
    title: "Compare it with the other papers",
    body: "One document can look clean and still disagree with the next. Reasoning across the KYC and KYB set catches what a single page cannot show.",
    out: [
      ["Registration says", "Asha Textiles"],
      ["Bank proof says", "Asha Textile Traders"],
      ["Result", "Names do not match"],
    ],
  },
  {
    id: "govern",
    label: "Govern",
    icon: FileCheck,
    title: "Decide, and leave a record",
    body: "Confidence thresholds and policy decide what can pass. Anything uncertain goes to a person, together with a Document Trust Receipt that explains why.",
    out: [
      ["Decision", "Sent to a human reviewer"],
      ["Reason codes", "Edited digit, pasted seal, name mismatch"],
      ["Evidence", "2 page regions, 1 cross-document link"],
      ["Confidence", "Below the policy threshold"],
      ["Record", "Model version, policy version, time"],
    ],
  },
] as const;

function Face({ uv = false }: { uv?: boolean }) {
  return (
    <div className={uv ? "doc-face doc-uv" : "doc-face"} aria-hidden>
      <div className="doc-band">
        <FlatRosette petals={16} />
        <FlatRosette petals={16} />
        <FlatRosette petals={16} />
      </div>
      <p className="doc-title">Merchant registration</p>
      <p className="doc-specimen">Specimen</p>
      <dl>
        <div data-field="name">
          <dt>Legal name</dt>
          <dd>Asha Textiles</dd>
        </div>
        <div data-field="reg">
          <dt>Registration no.</dt>
          <dd>SPC-0042-1187</dd>
        </div>
        <div>
          <dt>Address</dt>
          <dd>12 Sample Road, Hyderabad</dd>
        </div>
        <div data-field="turnover">
          <dt>Declared turnover</dt>
          <dd>
            ₹ <span className="doc-digit">8</span>,40,000
          </dd>
        </div>
      </dl>
      <div className="doc-foot">
        <svg viewBox="0 0 120 34" className="doc-sign">
          <path d="M4 24c10-18 16-20 17-12s-9 16-4 14 13-16 17-15-4 13 1 12 9-11 13-10-1 9 4 8 12-9 17-8 2 7 8 6 14-5 32-9" />
        </svg>
        <div className="doc-seal" data-field="seal">
          <FlatRosette petals={9} />
          <span>Seal</span>
        </div>
      </div>
    </div>
  );
}

export function DocLab() {
  const [index, setIndex] = useState(1);
  const [lit, setLit] = useState(false);
  const doc = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const inView = useInView(doc);
  const stage = stages[index];
  const lampOn = stage.id === "detect";

  // Sweep the lamp on its own until the visitor takes it.
  useEffect(() => {
    const el = doc.current;
    if (!el || !lampOn || !inView) return;
    const place = (x: number, y: number) => {
      el.style.setProperty("--lx", `${x}%`);
      el.style.setProperty("--ly", `${y}%`);
    };
    if (prefersReduced()) {
      place(16, 73);
      return;
    }
    let raf = 0;
    const loop = (now: number) => {
      if (!held.current) {
        // Swings between the two edited spots and lingers at each end.
        const swing = Math.sin(now / 1500);
        place(48 + swing * 34, 80 + swing * 8 - (1 - swing * swing) * 14);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [lampOn, inView]);

  const moveLamp = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    held.current = true;
    e.currentTarget.style.setProperty("--lx", `${((e.clientX - box.left) / box.width) * 100}%`);
    e.currentTarget.style.setProperty("--ly", `${((e.clientY - box.top) / box.height) * 100}%`);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + stages.length) % stages.length;
    setIndex(next);
    document.getElementById(`stage-${stages[next].id}`)?.focus();
  };

  return (
    <div className="lab">
      <div className="lab-stage" data-stage={stage.id}>
        <div
          ref={doc}
          className="doc"
          data-lit={(lampOn && lit) || undefined}
          onPointerMove={lampOn ? moveLamp : undefined}
          onPointerDown={lampOn ? moveLamp : undefined}
          onPointerLeave={() => {
            held.current = false;
          }}
        >
          <Face />
          <Face uv />
        </div>
        <div className="slip" aria-hidden>
          <p>Bank proof</p>
          <b>Asha Textile Traders</b>
          <span>Specimen</span>
        </div>
        <p className="verdict" aria-hidden>
          Held for review
        </p>
      </div>

      <div className="lab-side">
        <div className="tabs" role="tablist" aria-label="Verification stages" onKeyDown={onKey}>
          {stages.map((s, i) => (
            <button
              key={s.id}
              id={`stage-${s.id}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls="stage-panel"
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
            >
              <s.icon size={18} strokeWidth={1.6} aria-hidden />
              {s.label}
            </button>
          ))}
        </div>
        <div id="stage-panel" role="tabpanel" aria-labelledby={`stage-${stage.id}`} className="lab-panel" key={stage.id}>
          <h4>{stage.title}</h4>
          <p>{stage.body}</p>
          <dl className={stage.id === "govern" ? "readout receipt" : "readout"}>
            {stage.id === "govern" && <p className="receipt-title">Document Trust Receipt</p>}
            {stage.out.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {lampOn && (
            <button type="button" className="btn btn-small" aria-pressed={lit} onClick={() => setLit((v) => !v)}>
              <Flashlight size={15} />
              {lit ? "Use the lamp" : "Light the whole page"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
