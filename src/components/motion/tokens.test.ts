import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MOTION_DURATION_MS, MOTION_EASE, MOTION_STAGGER_MS } from "./tokens";

const css = readFileSync(join(process.cwd(), "src/app/motion.css"), "utf8");

function cssVar(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`--${name} is not defined in motion.css`);
  return match[1]!.trim();
}

describe("motion tokens", () => {
  it("keeps JS durations in step with motion.css", () => {
    expect(cssVar("duration-instant")).toBe(`${MOTION_DURATION_MS.instant}ms`);
    expect(cssVar("duration-fast")).toBe(`${MOTION_DURATION_MS.fast}ms`);
    expect(cssVar("duration-base")).toBe(`${MOTION_DURATION_MS.base}ms`);
    expect(cssVar("duration-slow")).toBe(`${MOTION_DURATION_MS.slow}ms`);
    expect(cssVar("motion-stagger")).toBe(`${MOTION_STAGGER_MS}ms`);
  });

  it("keeps JS easing curves in step with motion.css", () => {
    expect(cssVar("ease-out")).toBe(MOTION_EASE.out);
    expect(cssVar("ease-in-out")).toBe(MOTION_EASE.inOut);
    expect(cssVar("ease-in")).toBe(MOTION_EASE.in);
  });

  it("keeps every duration within the 100–400 ms range", () => {
    for (const ms of Object.values(MOTION_DURATION_MS)) {
      expect(ms).toBeGreaterThanOrEqual(100);
      expect(ms).toBeLessThanOrEqual(400);
    }
  });
});
