"use client";

import { useSyncExternalStore } from "react";
import { Flashlight, FlashlightOff } from "lucide-react";

function subscribe(onChange: () => void) {
  const watch = new MutationObserver(onChange);
  watch.observe(document.documentElement, { attributeFilter: ["data-lamp"] });
  return () => watch.disconnect();
}

export function LampToggle() {
  const on = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.lamp === "on",
    () => false,
  );

  const toggle = () => {
    const next = on ? "off" : "on";
    document.documentElement.dataset.lamp = next;
    try {
      localStorage.setItem("lamp", next);
    } catch {
      // Private windows can refuse storage; the theme still applies.
    }
  };

  return (
    <button
      type="button"
      className="lamp"
      onClick={toggle}
      aria-pressed={on}
      title={on ? "Back to daylight" : "See the page under UV light"}
    >
      {on ? <Flashlight size={16} /> : <FlashlightOff size={16} />}
      <span>UV lamp</span>
    </button>
  );
}
