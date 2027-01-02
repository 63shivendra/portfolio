import { Play } from "lucide-react";
import { projects, type Group } from "@/content/site";
import { LineIcon } from "./icons";

/** The projects of one group that are not shown in full above it. */
export function ProjectCells({ group, title }: { group: Group; title?: string }) {
  const items = projects.filter((p) => p.group === group && !p.featured);
  return (
    <>
      {title && <h3 className="cells-title">{title}</h3>}
      <ul className="cells" data-count={items.length}>
        {items.map((p) => (
          <li key={p.name}>
            <LineIcon name={p.icon} size={24} />
            <h4>
              <a href={p.code}>{p.name}</a>
            </h4>
            <p>{p.what}</p>
            <div>
              <span>{p.tech}</span>
              {p.demo && (
                <a href={p.demo}>
                  <Play size={12} aria-hidden />
                  Open<span className="sr-only"> {p.name}</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
