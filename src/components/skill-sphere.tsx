"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Orbit } from "lucide-react";
import { skillGroups } from "@/content/site";
import { TechIcon } from "./icons";
import { prefersReduced, useInView } from "./use-in-view";

const TAU = Math.PI * 2;
type Vec = [number, number, number];

const skills = skillGroups.flatMap((g) => g.items.map((s) => ({ ...s, group: g.id })));

/**
 * Even points on a sphere, sorted by longitude so that each skill group
 * occupies its own wedge and turns to face the visitor as a cluster.
 */
const positions: Vec[] = Array.from({ length: skills.length }, (_, i): Vec => {
  const y = 1 - ((i + 0.5) / skills.length) * 2;
  const r = Math.sqrt(1 - y * y);
  const a = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}).sort((a, b) => Math.atan2(a[2], a[0]) - Math.atan2(b[2], b[0]));

const nearest = (angle: number, reference: number) =>
  angle + Math.round((reference - angle) / TAU) * TAU;

export function SkillSphere() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const inView = useInView(stage);
  const [selected, setSelected] = useState("PyTorch");
  const skill = skills.find((s) => s.name === selected)!;
  const motion = useRef({
    x: Math.asin(positions[0][1]) * 0.8, y: Math.atan2(-positions[0][0], positions[0][2]), vx: 0, vy: 0, dragging: false, moved: false, hover: false,
    goal: null as null | [number, number], dirty: true,
  });
  const selectedRef = useRef(selected);

  const choose = (name: string) => {
    const [x, y, z] = positions[skills.findIndex((s) => s.name === name)];
    const m = motion.current;
    m.goal = [Math.asin(y) * 0.8, nearest(Math.atan2(-x, z), m.y)];
    m.vx = m.vy = 0;
    m.dirty = true;
    selectedRef.current = name;
    setSelected(name);
  };

  useEffect(() => {
    const box = stage.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!box || !cv || !ctx || !inView) return;
    const labels = [...box.querySelectorAll<HTMLButtonElement>("[data-skill]")];
    const reduced = prefersReduced();
    const m = motion.current;
    let w = 0;
    let h = 0;
    let line = "";
    let hot = "";

    const measure = () => {
      w = box.clientWidth;
      h = box.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const css = getComputedStyle(document.documentElement);
      line = css.getPropertyValue("--ink-3").trim();
      hot = css.getPropertyValue("--teal").trim();
      m.dirty = true;
    };
    measure();

    const project = ([x, y, z]: Vec): Vec => {
      const cy = Math.cos(m.y);
      const sy = Math.sin(m.y);
      const cx = Math.cos(m.x);
      const sx = Math.sin(m.x);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
    };

    const draw = () => {
      const rx = Math.min(w * 0.39, 270);
      const ry = Math.min(h * 0.42, 250);
      const at = (p: Vec) => {
        const k = 1 + p[2] * 0.12;
        return [w / 2 + p[0] * rx * k, h / 2 + p[1] * ry * k] as const;
      };
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;

      // Great circles, so the sphere reads as a solid even between labels.
      ctx.strokeStyle = line;
      for (let c = 0; c < 9; c++) {
        const a = (c / 9) * Math.PI;
        let prev: Vec | null = null;
        for (let s = 0; s <= 60; s++) {
          const t = (s / 60) * TAU;
          const p = project([Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]);
          if (prev) {
            ctx.globalAlpha = 0.07 + 0.13 * Math.max(0, p[2]);
            ctx.beginPath();
            ctx.moveTo(...at(prev));
            ctx.lineTo(...at(p));
            ctx.stroke();
          }
          prev = p;
        }
      }

      const placed = positions.map(project);
      const hub = skills.findIndex((s) => s.name === selectedRef.current);
      ctx.strokeStyle = hot;
      ctx.lineWidth = 1.5;
      skills.forEach((s, i) => {
        if (i === hub || s.group !== skills[hub].group) return;
        ctx.globalAlpha = 0.12 + 0.5 * Math.max(0, (placed[hub][2] + placed[i][2]) / 2);
        ctx.beginPath();
        ctx.moveTo(...at(placed[hub]));
        ctx.lineTo(...at(placed[i]));
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      labels.forEach((el, i) => {
        const p = placed[i];
        const [x, y] = at(p);
        const near = (p[2] + 1) / 2;
        const isHot = skills[i].name === selectedRef.current;
        el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(0.72 + near * 0.32).toFixed(3)})`;
        el.style.opacity = isHot ? "1" : Math.max(0, Math.min(1, (p[2] + 0.25) / 0.95)).toFixed(3);
        el.style.zIndex = String(isHot ? 200 : Math.round(near * 100));
        el.style.pointerEvents = p[2] > 0 ? "auto" : "none";
      });
    };

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!m.dragging) {
        if (m.goal) {
          const k = reduced ? 1 : 1 - Math.exp(-dt * 5);
          m.x += (m.goal[0] - m.x) * k;
          m.y += (m.goal[1] - m.y) * k;
          m.dirty = true;
          if (Math.abs(m.goal[0] - m.x) + Math.abs(m.goal[1] - m.y) < 0.002) m.goal = null;
        } else {
          const idle = !reduced && !m.hover ? 0.1 : 0;
          m.y += (m.vy + idle) * dt;
          m.x = Math.max(-1.2, Math.min(1.2, m.x + m.vx * dt));
          m.vx *= Math.exp(-dt * 2.4);
          m.vy *= Math.exp(-dt * 1.8);
          if (idle || Math.abs(m.vx) + Math.abs(m.vy) > 0.001) m.dirty = true;
        }
      }
      if (m.dirty) {
        m.dirty = false;
        draw();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const size = new ResizeObserver(measure);
    size.observe(box);
    const theme = new MutationObserver(measure);
    theme.observe(document.documentElement, { attributeFilter: ["data-lamp"] });

    let px = 0;
    let py = 0;
    const down = (e: PointerEvent) => {
      m.dragging = true;
      m.moved = false;
      m.goal = null;
      px = e.clientX;
      py = e.clientY;
    };
    const move = (e: PointerEvent) => {
      if (!m.dragging) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      if (Math.abs(dx) + Math.abs(dy) > 3) m.moved = true;
      px = e.clientX;
      py = e.clientY;
      m.y += dx * 0.007;
      m.x = Math.max(-1.2, Math.min(1.2, m.x - dy * 0.006));
      m.vy = dx * 0.32;
      m.vx = -dy * 0.25;
      m.dirty = true;
    };
    const up = () => {
      m.dragging = false;
    };
    const enter = (e: PointerEvent) => {
      m.hover = e.pointerType === "mouse";
    };
    const leave = () => {
      m.hover = false;
    };
    box.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    box.addEventListener("pointerenter", enter);
    box.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      theme.disconnect();
      box.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      box.removeEventListener("pointerenter", enter);
      box.removeEventListener("pointerleave", leave);
    };
  }, [inView]);

  return (
    <div className="skills">
      <div className="skill-list">
        {skillGroups.map((g) => (
          <section key={g.id} data-on={skill.group === g.id || undefined}>
            <h3>{g.label}</h3>
            <ul>
              {g.items.map((s) => (
                <li key={s.name}>
                  <button type="button" aria-pressed={selected === s.name} onClick={() => choose(s.name)}>
                    {s.icon && <TechIcon name={s.icon} />}
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="sphere-col">
        <div ref={stage} className="sphere" aria-hidden>
          <canvas ref={canvas} />
          {skills.map((s) => (
            <button
              key={s.name}
              type="button"
              tabIndex={-1}
              data-skill
              data-on={selected === s.name || undefined}
              data-kin={s.group === skill.group || undefined}
              onClick={() => {
                if (!motion.current.moved) choose(s.name);
              }}
            >
              {s.icon && <TechIcon name={s.icon} />}
              {s.name}
            </button>
          ))}
        </div>
        <div className="proof" aria-live="polite">
          <p>
            <b>{skill.name}</b>
            {skill.studied ? " studied in" : skill.proof ? " used in" : " is on my résumé. Ask me where I have used it."}
          </p>
          {skill.proof && (
            <ul>
              {skill.proof.map(([label, href]) => (
                <li key={label}>
                  <a href={href}>
                    {label}
                    <ArrowUpRight size={14} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="hint">
          <Orbit size={16} aria-hidden /> Drag to turn it all the way round. Pick any skill to see the proof.
        </p>
      </div>
    </div>
  );
}
