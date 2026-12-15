/**
 * GET — course progress: completedCount / totalCount, progressPercent, optional per-module.
 */
import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/require";
import { getCourseProgress } from "@/server/learning/progress.service";
import { AppError } from "@/server/lib/errors";
import { handleRoute } from "@/server/lib/route";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" } as const;

export const GET = handleRoute(async (_request: Request, ctx: { params: Promise<{ courseId: string }> }) => {
  const session = await requireAuth();
  const { courseId } = await ctx.params;

  const progress = await getCourseProgress(session.user.id, courseId);
  if (!progress) throw new AppError("NOT_FOUND", 404, "Course not found");

  return NextResponse.json(
    {
      courseId: progress.courseId,
      completedCount: progress.completedCount,
      totalCount: progress.totalCount,
      progressPercent: progress.progressPercent,
      modules: progress.modules,
    },
    { headers: PRIVATE_HEADERS }
  );
});
