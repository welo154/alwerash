import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/require";
import { prisma } from "@/server/db/prisma";
import { AppError } from "@/server/lib/errors";
import { handleRoute } from "@/server/lib/route";
import { assertMuxApiConfigured } from "@/server/mux/config";
import { createDirectUpload } from "@/server/mux/mux.service";

/** POST — a one-time Mux upload URL the admin's browser sends the video file to. */
export const POST = handleRoute(async (_req: Request, ctx: { params: Promise<{ lessonId: string }> }) => {
  await requireRole(["ADMIN"]);
  assertMuxApiConfigured();
  const { lessonId } = await ctx.params;

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { type: true, video: { select: { id: true } } },
  });
  if (!lesson) throw new AppError("NOT_FOUND", 404, "Lesson not found");
  if (lesson.type !== "VIDEO") {
    throw new AppError("BAD_REQUEST", 400, "Lesson is not a video lesson");
  }
  if (lesson.video) {
    throw new AppError("BAD_REQUEST", 400, "This lesson already has a video. Delete it first to replace.");
  }

  const { uploadId, url } = await createDirectUpload(lessonId);
  return NextResponse.json({ uploadId, url });
});
