import type { Metadata } from "next";

const SITE_NAME = "Alwerash";
const DEFAULT_IMAGE = "/brand/og-default.png";

/** Google cuts descriptions at roughly this length; cut on a word instead. */
const DESCRIPTION_MAX = 160;

export const NOINDEX: Metadata["robots"] = { index: false, follow: true };

export function clampDescription(text: string, max = DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, "")}…`;
}

/**
 * Title, description, canonical address and share preview for a public page.
 * `path` is resolved against `metadataBase` in the root layout.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  /** Skip the "| ALWERASH" suffix. */
  absoluteTitle?: boolean;
}): Metadata {
  const summary = clampDescription(description);
  const images = [image?.trim() || DEFAULT_IMAGE];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: summary,
    alternates: { canonical: path },
    openGraph: { title, description: summary, url: path, siteName: SITE_NAME, type: "website", images },
    twitter: { card: "summary_large_image", title, description: summary, images },
  };
}

function absoluteUrl(base: string, pathOrUrl: string): string {
  return new URL(pathOrUrl, `${base}/`).toString();
}

function organization(base: string) {
  return {
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: SITE_NAME,
    alternateName: "الورش",
    url: `${base}/`,
    logo: absoluteUrl(base, "/brand/alwerash-logo.png"),
  };
}

/** Tells Google the site's name and logo. Home page only. */
export function siteJsonLd(base: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization(base),
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        name: SITE_NAME,
        alternateName: "الورش",
        url: `${base}/`,
        publisher: { "@id": `${base}/#organization` },
      },
    ],
  };
}

export function breadcrumbJsonLd(base: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(base, item.path),
    })),
  };
}

// Ratings are left out on purpose: they are typed in by admins, and Google
// only accepts ratings that come from real reviews.
export function courseJsonLd(
  base: string,
  course: { title: string; description: string; path: string; image?: string | null }
) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    url: absoluteUrl(base, course.path),
    ...(course.image ? { image: absoluteUrl(base, course.image) } : {}),
    provider: organization(base),
  };
}

export function itemListJsonLd(base: string, paths: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: paths.map((path, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(base, path),
    })),
  };
}

/** Titles come from the database, so `<` is escaped to keep them inside the script tag. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
