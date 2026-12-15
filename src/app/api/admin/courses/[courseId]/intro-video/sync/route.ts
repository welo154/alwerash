import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/require";
import { handleRoute } from "@/server/lib/route";
import { assertMuxApiConfigured } from "@/server/mux/config";
import { syncCourseIntroVideoFromMux } from "@/server/mux/mux.service";

/** POST — ask Mux whether the intro upload finished, for when the webhook cannot reach this server. */
export const POST = handleRoute(async (_req: Request, ctx: { params: Promise<{ courseId: string }> }) => {
  await requireRole(["ADMIN"]);
  assertMuxApiConfigured();
  const { courseId } = await ctx.params;

  const result = await syncCourseIntroVideoFromMux(courseId);
  return NextResponse.json({
    linked: result.linked,
    status: result.status,
    playbackId: result.playbackId,
  });
});
