import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INTRO_SCRIPT, INTRO_SEEN_KEY } from "./intro-script";

/** Runs the inline script against a stand-in browser and reports whether the intro started. */
function run({ path = "/", hash = "", reduced = false, visibility = "visible", seen = false, blockedStorage = false } = {}) {
  const store = new Map<string, string>(seen ? [[INTRO_SEEN_KEY, "1"]] : []);
  const dataset: Record<string, string> = {};
  const fakeWindow = {
    location: { pathname: path, hash },
    matchMedia: () => ({ matches: reduced }),
    addEventListener: () => {},
    removeEventListener: () => {},
    get sessionStorage() {
      if (blockedStorage) throw new Error("SecurityError");
      return {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
      };
    },
  };
  const fakeDocument = {
    documentElement: { dataset },
    visibilityState: visibility,
    readyState: "loading",
    addEventListener: () => {},
  };
  new Function("window", "document", INTRO_SCRIPT)(fakeWindow, fakeDocument);
  return { dataset, store };
}

describe("intro script", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("plays on the first visit to the home page and remembers it", () => {
    const { dataset, store } = run();
    expect(dataset.intro).toBe("on");
    expect(store.has(INTRO_SEEN_KEY)).toBe(true);
  });

  it.each([
    ["another page", { path: "/course" }],
    ["a link to a section", { hash: "#faq" }],
    ["reduced motion", { reduced: true }],
    ["a background tab", { visibility: "hidden" }],
    ["a tab that has seen it", { seen: true }],
  ])("stays off for %s", (_name, options) => {
    expect(run(options).dataset.intro).toBeUndefined();
  });

  it("still plays when storage is blocked", () => {
    expect(run({ blockedStorage: true }).dataset.intro).toBe("on");
  });

  it("removes itself even if the page never finishes loading", () => {
    const { dataset } = run();
    vi.advanceTimersByTime(4000);
    expect(dataset.intro).toBeUndefined();
  });
});
