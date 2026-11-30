/**
 * GET — lesson progress for resume (last_position_seconds, completed_at).
 * PATCH — save position (and optional duration); marks completed when ≥90% or last 30s.
 *
 * Both verify lesson access server-side so a free account cannot read or write
 * progress against paid lessons.
 */
import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { requireAuth } from "@/server/auth/require";
import { authorizeLessonAccess } from "@/server/authz/lesson-access";
import {
  getLessonProgress,
  saveLessonProgress,
  type LessonProgressRecord,
} from "@/server/learning/progress.service";
import { updateLessonProgressBodySchema } from "@/server/learning/progress.schemas";
import { handleRoute } from "@/server/lib/route";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" } as const;

type Ctx = { params: Promise<{ lessonId: string }> };

/** Returns the course the lesson belongs to, which the save needs anyway. */
async function authorize(session: Session, lessonId: string) {
  return authorizeLessonAccess({
    lessonId,
    action: "WRITE_PROGRESS",
    viewer: {
      userId: session.user.id,
      email: session.user.email ?? null,
      roles: session.user.roles ?? [],
    },
  });
}

function progressJson(lessonId: string, progress: LessonProgressRecord | null) {
  return NextResponse.json(
    {
      lessonId,
      lastPositionSeconds: progress?.lastPositionSeconds ?? 0,
      watchSeconds: progress?.watchSeconds ?? 0,
      completedAt: progress?.completedAt?.toISOString() ?? null,
    },
    { headers: PRIVATE_HEADERS }
  );
}

export const GET = handleRoute(async (_request: Request, ctx: Ctx) => {
  const session = await requireAuth();
  const { lessonId } = await ctx.params;
  await authorize(session, lessonId);

  return progressJson(lessonId, await getLessonProgress(session.user.id, lessonId));
});

export const PATCH = handleRoute(async (request: Request, ctx: Ctx) => {
  const session = await requireAuth();
  const { lessonId } = await ctx.params;
  const grant = await authorize(session, lessonId);

  // A malformed body is a ZodError, which handleRoute reports as 400.
  const body = updateLessonProgressBodySchema.parse(await request.json().catch(() => null));

  const progress = await saveLessonProgress({
    userId: session.user.id,
    lessonId,
    courseId: grant.courseId,
    positionSeconds: body.positionSeconds,
    durationSeconds: body.durationSeconds,
    watchedSecondsTotal: body.watchedSecondsTotal,
  });

  return progressJson(lessonId, progress);
});
