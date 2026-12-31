import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidateTag, revalidatePath: vi.fn() }));

import { PUBLIC_CATALOG_CACHE_TAG, expirePublicCatalog, isCatalogWrite } from "./revalidate-public-paths";

describe("catalog cache invalidation", () => {
  beforeEach(() => {
    revalidateTag.mockReset();
  });

  it("matches writes to catalog tables only", () => {
    expect(isCatalogWrite("Lesson", "update")).toBe(true);
    expect(isCatalogWrite("Course", "deleteMany")).toBe(true);
    expect(isCatalogWrite("LessonArticle", "upsert")).toBe(true);
    expect(isCatalogWrite("Course", "findMany")).toBe(false);
    // Written on every progress save: must never drop the catalog cache.
    expect(isCatalogWrite("LessonProgress", "upsert")).toBe(false);
    expect(isCatalogWrite(undefined, "$executeRaw")).toBe(false);
  });

  it("expires the tag immediately", () => {
    expirePublicCatalog();
    expect(revalidateTag).toHaveBeenCalledWith(PUBLIC_CATALOG_CACHE_TAG, { expire: 0 });
  });

  it("does not fail a write made outside a request", () => {
    revalidateTag.mockImplementation(() => {
      throw new Error("Invariant: static generation store missing");
    });
    expect(() => expirePublicCatalog()).not.toThrow();
  });
});
