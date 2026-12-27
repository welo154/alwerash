import { describe, expect, it } from "vitest";
import { breadcrumbJsonLd, clampDescription, courseJsonLd, pageMetadata, serializeJsonLd } from "./seo";

const BASE = "https://www.alwerash.com";

describe("clampDescription", () => {
  it("keeps short text and collapses whitespace", () => {
    expect(clampDescription("  Learn\n\n design ")).toBe("Learn design");
  });

  it("cuts long text on a word, within the limit", () => {
    const out = clampDescription("word ".repeat(80));
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("word…")).toBe(true);
  });
});

describe("pageMetadata", () => {
  it("sets the canonical address and falls back to the brand share image", () => {
    const meta = pageMetadata({ title: "Mentors", description: "d", path: "/mentors", image: " " });
    expect(meta.title).toBe("Mentors");
    expect(meta.alternates?.canonical).toBe("/mentors");
    expect(meta.openGraph?.images).toEqual(["/brand/og-default.png"]);
  });
});

describe("structured data", () => {
  it("cannot be broken out of by a title containing a closing script tag", () => {
    const title = "</script><script>alert(1)</script>";
    const out = serializeJsonLd(courseJsonLd(BASE, { title, description: "d", path: "/course/1" }));
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe(title);
  });

  it("makes addresses absolute and leaves external images alone", () => {
    const course = courseJsonLd(BASE, { title: "t", description: "d", path: "/course/1", image: "https://cdn.test/a.png" });
    expect(course.url).toBe(`${BASE}/course/1`);
    expect(course.image).toBe("https://cdn.test/a.png");
    const crumbs = breadcrumbJsonLd(BASE, [{ name: "Home", path: "/" }, { name: "Courses", path: "/course" }]);
    expect(crumbs.itemListElement.map((i) => i.item)).toEqual([`${BASE}/`, `${BASE}/course`]);
  });
});
