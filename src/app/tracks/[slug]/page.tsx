import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, NOINDEX, pageMetadata } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";
import { publicGetTrackBySlug, publicListTracks } from "@/server/content/public.service";
import { courseCardStats } from "@/lib/content/course-card-stats";
import { courseTypeBadgeLabel } from "@/lib/content/course-type-badge";
import { AppError } from "@/server/lib/errors";
import {
  LearnCoursesSidebar,
  buildLearnSidebarCategories,
} from "@/components/learn/LearnCoursesSidebar";
import { LearnCoursesPageFilterBar } from "@/components/learn/LearnCoursesPageFilterBar";
import { TrackCoursesSection } from "@/components/tracks/TrackCoursesSection";

// Shared by the metadata and the page, so each request reads the track once.
const loadTrack = cache(publicGetTrackBySlug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const track = await loadTrack(slug);
    return pageMetadata({
      title: /courses?$/i.test(track.title.trim()) ? track.title.trim() : `${track.title.trim()} Courses`,
      description:
        track.description?.trim() ||
        `Learn ${track.title.trim()} online with step-by-step courses taught by working professionals on Alwerash.`,
      path: `/tracks/${encodeURIComponent(track.slug)}`,
      image: track.coverImage,
    });
  } catch (e) {
    if (e instanceof AppError && e.status === 404) return { title: "Track not found", robots: NOINDEX };
    throw e;
  }
}

export default async function TrackPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let track;
  try {
    track = await loadTrack(slug);
  } catch (e) {
    if (e instanceof AppError && e.status === 404) notFound();
    throw e;
  }

  const tracks = await publicListTracks();
  const sidebarCategories = buildLearnSidebarCategories(tracks);

  const courseItems = track.courses.map((c) => ({
    id: c.id,
    href: `/course/${c.id}`,
    title: c.title,
    titleAr: c.titleAr,
    authorLabel: c.instructorName?.trim() || "Instructor",
    authorLabelAr: c.instructorNameAr,
    tagPrimary: track.title.toUpperCase(),
    typeLabel: courseTypeBadgeLabel(c),
    coverImageSrc: c.coverImage,
    ...courseCardStats(c),
    rating: c.rating ?? null,
    popularOrder: c.featuredMostPlayedOrder ?? null,
  }));

  return (
    <div className="min-w-0 max-w-full overflow-x-clip bg-white pb-16 max-lg:pt-[25px] font-sans lg:pt-[50px]">
      <JsonLd
        data={breadcrumbJsonLd(getSiteUrl(), [
          { name: "Home", path: "/" },
          { name: "Tracks", path: "/tracks" },
          { name: track.title, path: `/tracks/${encodeURIComponent(track.slug)}` },
        ])}
      />
      <div className="lg:hidden">
        <div className="pl-6 sm:pl-8">
          <LearnCoursesPageFilterBar categories={sidebarCategories} />
        </div>
        <div
          aria-hidden
          className="mx-auto mt-[19px] hidden w-[393px] max-w-full bg-black opacity-60 max-[743px]:block"
          style={{ height: 0, borderTop: "1px solid #000" }}
        />
      </div>

      <div className="mx-auto w-full min-w-0 max-w-[1400px] pl-6 sm:pl-8 lg:pl-10">
        <div className="flex min-w-0 max-w-full flex-col overflow-x-visible lg:flex-row lg:items-start lg:gap-[55px]">
          <div
            className="hidden lg:sticky lg:top-8 lg:z-40 lg:block lg:self-start"
            style={{ marginTop: -14 }}
          >
            <LearnCoursesSidebar
              categories={sidebarCategories}
              activeCategoryKey={`track-${track.id}`}
              headingsOnly
              defaultSection="categories"
            />
          </div>

          <main className="min-w-0 flex-1">
            <TrackCoursesSection
              trackTitle={track.title}
              courses={courseItems}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
