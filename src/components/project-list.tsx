"use client";

import { useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { areas, projects } from "@/content/site";
import { LineIcon } from "./icons";

const filters = [
  { id: "all", label: "All", count: projects.length },
  ...areas.map((a) => ({ ...a, count: projects.filter((p) => p.areas.includes(a.id)).length })),
] as const;

type Filter = (typeof filters)[number]["id"];

function Demo({ href, name }: { href: string; name: string }) {
  const inner = (
    <>
      <Play size={12} aria-hidden />
      Live demo<span className="sr-only"> of {name}</span>
    </>
  );
  return href.startsWith("/") ? <Link href={href}>{inner}</Link> : <a href={href}>{inner}</a>;
}

/** Every project in one grid. A project can sit in more than one area. */
export function ProjectList() {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState(false);
  const shown = projects.filter((p) => filter === "all" || p.areas.includes(filter));

  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {filters.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label} <span>{f.count}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} projects shown
      </p>
      <ul className="all-projects" key={filter} id="project-grid" data-short={filter === "all" && !open}>
        {shown.map((p) => (
          <li key={p.name}>
            <LineIcon name={p.icon} size={24} />
            <h3>
              <a href={p.code ?? p.more}>{p.name}</a>
            </h3>
            <p>{p.what}</p>
            <div>
              {p.status && <b>{p.status}</b>}
              <span>{p.tech}</span>
              {p.demo && <Demo href={p.demo} name={p.name} />}
            </div>
          </li>
        ))}
      </ul>
      {filter === "all" && !open && (
        <button type="button" className="btn show-all" aria-controls="project-grid" onClick={() => setOpen(true)}>
          Show all {projects.length} projects
        </button>
      )}
    </>
  );
}
