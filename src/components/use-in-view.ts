"use client";

import { useEffect, useState, type RefObject } from "react";

/** True while the element is on screen. Used to pause every loop off screen. */
export function useInView(ref: RefObject<Element | null>, margin = "0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: margin },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, margin]);
  return inView;
}

export const prefersReduced = () =>
  typeof window !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;
