"use client";

import { useEffect, useState } from "react";
import { MOTION_DURATION_MS } from "./tokens";

export type PresenceState = "open" | "closed";

/**
 * Keeps an element mounted long enough to play its exit animation.
 *
 *   const { present, state } = usePresence(open);
 *   if (!present) return null;
 *   return <div className="motion-dialog" data-state={state}>…</div>;
 *
 * `state` drives the CSS in src/app/motion.css (`data-state="closed"` plays
 * the exit). The exit always fits inside `exitMs`, so the element is removed
 * right after it finishes; reduced motion uses a shorter fade, never longer.
 */
export function usePresence(open: boolean, exitMs: number = MOTION_DURATION_MS.base) {
  const [present, setPresent] = useState(open);

  // Mount straight away on open (during render, so the first frame already
  // shows the entering element); unmount after the exit has played.
  if (open && !present) setPresent(true);

  useEffect(() => {
    if (open || !present) return;
    const id = window.setTimeout(() => setPresent(false), exitMs);
    return () => window.clearTimeout(id);
  }, [open, present, exitMs]);

  return { present: open || present, state: (open ? "open" : "closed") as PresenceState };
}
