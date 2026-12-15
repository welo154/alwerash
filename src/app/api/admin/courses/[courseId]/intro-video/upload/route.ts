import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/require";
import { handleRoute } from "@/server/lib/route";
import { assertMuxApiConfigured } from "@/server/mux/config";
import { createDirectUploadForCourseIntro } from "@/server/mux/mux.service";

/** POST — a one-time Mux upload URL for the course's public intro video. */
export const POST = handleRoute(async (_req: Request, ctx: { params: Promise<{ courseId: string }> }) => {
  await requireRole(["ADMIN"]);
  assertMuxApiConfigured();
  const { courseId } = await ctx.params;

  const { uploadId, url } = await createDirectUploadForCourseIntro(courseId);
  return NextResponse.json({ uploadId, url });
});
