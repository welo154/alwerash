import { revalidatePath, revalidateTag } from "next/cache";

export const PUBLIC_CATALOG_CACHE_TAG = "public-catalog";

/** Admin edits must show on public pages right away, not after a stale render. */
const IMMEDIATELY = { expire: 0 };

/** Tables whose rows appear in cached public catalog reads. */
const CATALOG_MODELS = new Set([
  "Track",
  "Course",
  "Module",
  "Lesson",
  "LessonVideo",
  "LessonArticle",
  "Mentor",
  "StudentStory",
]);
const WRITE_OPERATION = /^(create|update|upsert|delete)/;

export function isCatalogWrite(model: string | undefined, operation: string): boolean {
  return model !== undefined && CATALOG_MODELS.has(model) && WRITE_OPERATION.test(operation);
}

/**
 * Drop cached catalog reads. The Prisma client calls this after every write to a
 * catalog table; raw SQL writes call it themselves. Next.js applies it when the
 * request finishes, so a surrounding transaction has committed by then.
 */
export function expirePublicCatalog(): void {
  try {
    revalidateTag(PUBLIC_CATALOG_CACHE_TAG, IMMEDIATELY);
  } catch {
    // Not inside a Next.js request (a script or a test): entries expire after 60 seconds.
  }
}

/** Call after track (or other catalog) mutations so `/`, courses, library, and events pick up changes. */
export function revalidatePublicCatalogPaths() {
  revalidateTag(PUBLIC_CATALOG_CACHE_TAG, IMMEDIATELY);
  revalidatePath("/");
  revalidatePath("/course");
  revalidatePath("/course-access");
  revalidatePath("/tracks");
  revalidatePath("/library");
  revalidatePath("/events");
}

/** Call after a student story changes so every “Why students love” section refreshes. */
export function revalidateStudentStoryPaths() {
  revalidateTag(PUBLIC_CATALOG_CACHE_TAG, IMMEDIATELY);
  revalidatePath("/");
  revalidatePath("/home");
  revalidatePath("/course/[courseId]", "page");
  revalidatePath("/library/books/[id]", "page");
}

/** Call after mentor create/update/delete so landing and directory pages refresh. */
export function revalidatePublicMentorPaths() {
  revalidateTag(PUBLIC_CATALOG_CACHE_TAG, IMMEDIATELY);
  revalidatePath("/");
  revalidatePath("/home");
  revalidatePath("/mentors");
}
