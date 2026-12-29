"use client";

import { useEffect, useRef, useState } from "react";
import { FlatRosette } from "./flat-rosette";

export function Rosette() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let unmount: (() => void) | undefined;
    let cancelled = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./rosette-scene")
      .then(({ mountRosette }) => {
        if (!cancelled) unmount = mountRosette(canvas, reduced);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      unmount?.();
    };
  }, []);

  return (
    <div className="rosette" aria-hidden>
      {failed ? <FlatRosette className="rosette-flat" /> : <canvas ref={ref} />}
    </div>
  );
}
