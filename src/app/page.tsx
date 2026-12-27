import type { Metadata } from "next";
import { GuestLanding } from "@/components/landing/GuestLanding";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, siteJsonLd } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";
import { getLocale } from "@/server/i18n";

const COPY = {
  en: {
    title: "ALWERASH | Online Courses in Design, Motion and UI/UX",
    description:
      "Learn design, motion, illustration and UI/UX online from working professionals. Subscribe once and get every Alwerash course and track.",
  },
  ar: {
    title: "الورش | دورات تصميم وموشن وUI/UX أونلاين",
    description:
      "تعلّم التصميم والموشن والرسم وUI/UX أونلاين من محترفين عاملين في المجال. اشترك مرة واحدة واحصل على جميع دورات الورش.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ ...COPY[await getLocale()], path: "/", absoluteTitle: true });
}

/**
 * Guest marketing home (`/`). Middleware sends every request that carries a
 * session cookie to `/home`, `/admin`, `/mentor`, or `/instructor`, so this page
 * only ever renders for signed-out visitors.
 *
 * Rendered per request because the root layout reads the language cookie; every
 * data source on the page is cached for 60s under the public-catalog tag.
 */
export default function GuestLandingPage() {
  return (
    <>
      <JsonLd data={siteJsonLd(getSiteUrl())} />
      <GuestLanding />
    </>
  );
}
