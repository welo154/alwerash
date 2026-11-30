import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/require";
import { prisma } from "@/server/db/prisma";
import { AppError } from "@/server/lib/errors";
import { handleRoute } from "@/server/lib/route";
import { assertMuxApiConfigured } from "@/server/mux/config";
import { syncLessonVideoFromMux } from "@/server/mux/mux.service";

/** GET — ask Mux whether the upload finished, for when the webhook cannot reach this server. */
export const GET = handleRoute(async (_req: Request, ctx: { params: Promise<{ lessonId: string }> }) => {
  await requireRole(["ADMIN"]);
  assertMuxApiConfigured();
  const { lessonId } = await ctx.params;

  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
  if (!lesson) throw new AppError("NOT_FOUND", 404, "Lesson not found");

  return NextResponse.json(await syncLessonVideoFromMux(lessonId));
});
