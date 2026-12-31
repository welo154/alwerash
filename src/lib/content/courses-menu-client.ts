import type { CoursesMenuPayload } from "@/server/content/public.service";

let pending: Promise<CoursesMenuPayload | null> | null = null;

async function requestMenu(): Promise<CoursesMenuPayload | null> {
  const res = await fetch("/api/catalog/courses-menu");
  if (!res.ok) return null;
  const data = (await res.json()) as CoursesMenuPayload;
  return Array.isArray(data.allCourses) && Array.isArray(data.software) ? data : null;
}

/**
 * Menu links for the header panel and the footer. Both are on every page, so they
 * share one request per page load. A failed request is retried by the next caller.
 */
export function loadCoursesMenu(): Promise<CoursesMenuPayload | null> {
  pending ??= requestMenu()
    .catch(() => null)
    .then((menu) => {
      if (!menu) pending = null;
      return menu;
    });
  return pending;
}
