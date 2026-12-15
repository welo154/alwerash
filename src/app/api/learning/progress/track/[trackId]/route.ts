/**
 * GET — track progress: completedCount / totalCount, progressPercent.
 */
import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/require";
import { getTrackProgress } from "@/server/learning/progress.service";
import { AppError } from "@/server/lib/errors";
import { handleRoute } from "@/server/lib/route";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" } as const;

export const GET = handleRoute(async (_request: Request, ctx: { params: Promise<{ trackId: string }> }) => {
  const session = await requireAuth();
  const { trackId } = await ctx.params;

  const progress = await getTrackProgress(session.user.id, trackId);
  if (!progress) throw new AppError("NOT_FOUND", 404, "Track not found");

  return NextResponse.json(
    {
      trackId: progress.trackId,
      trackTitle: progress.trackTitle,
      completedCount: progress.completedCount,
      totalCount: progress.totalCount,
      progressPercent: progress.progressPercent,
    },
    { headers: PRIVATE_HEADERS }
  );
});
