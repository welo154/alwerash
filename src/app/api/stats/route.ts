import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { prisma } from "@/server/db/prisma";

export type PlatformStats = {
  activeLearners: number;
  courses: number;
  tracks: number;
  completionRate: number;
  /** Total minutes watched across the platform. */
  watchTime: number;
  /** Certificates issued. */
  certificates: number;
};

const EMPTY_STATS: PlatformStats = {
  activeLearners: 0,
  courses: 0,
  tracks: 0,
  completionRate: 0,
  watchTime: 0,
  certificates: 0,
};

const STATS_TTL_SECONDS = 300;

/**
 * These are whole-table aggregates, and this endpoint is public and called by
 * every landing-page visit. Uncached, each visitor cost six table scans and
 * anyone could drive the database by requesting it in a loop. The figures only
 * need to be roughly current, so they are computed at most once every five
 * minutes and shared by all visitors.
 */
const readPlatformStats = unstable_cache(
  async (): Promise<PlatformStats> => {
    const [learnerRoles, courses, tracks, startedLessons, completedLessons, watch, certificates] =
      await Promise.all([
        prisma.userRole.count({ where: { role: "LEARNER" } }),
        prisma.course.count({ where: { published: true } }),
        prisma.track.count({ where: { published: true } }),
        prisma.lessonProgress.count(),
        prisma.lessonProgress.count({ where: { completedAt: { not: null } } }),
        prisma.userLearningDay.aggregate({ _sum: { watchSecondsTotal: true } }),
        prisma.certificate.count(),
      ]);

    return {
      activeLearners: learnerRoles,
      courses,
      tracks,
      completionRate: startedLessons > 0 ? Math.round((completedLessons / startedLessons) * 100) : 0,
      watchTime: Math.round((watch._sum.watchSecondsTotal ?? 0) / 60),
      certificates,
    };
  },
  ["platform-stats"],
  { revalidate: STATS_TTL_SECONDS }
);

/** GET /api/stats — public platform statistics for the landing page. */
export async function GET() {
  try {
    const stats = await readPlatformStats();
    return NextResponse.json(stats, {
      headers: {
        "Cache-Control": `public, s-maxage=${STATS_TTL_SECONDS}, stale-while-revalidate=${STATS_TTL_SECONDS * 2}`,
      },
    });
  } catch (err) {
    console.error("Stats API failed:", err);
    // Not cached, so a brief database problem is not shown to visitors for five minutes.
    return NextResponse.json(EMPTY_STATS, { headers: { "Cache-Control": "no-store" } });
  }
}
