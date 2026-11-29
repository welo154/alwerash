/**
 * Motion tokens for JavaScript-driven animation (Web Animations API, timers).
 * They mirror the CSS custom properties in src/app/motion.css; change both
 * together.
 */
export const MOTION_DURATION_MS = {
  instant: 100,
  fast: 150,
  base: 240,
  slow: 400,
} as const;

export const MOTION_EASE = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  in: "cubic-bezier(0.5, 0, 0.75, 0)",
} as const;

/** Delay between items of a staggered reveal, and how many items get one. */
export const MOTION_STAGGER_MS = 60;
export const MOTION_MAX_STAGGER_STEPS = 8;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.(REDUCED_MOTION_QUERY).matches;
}
