/**
 * Week 4 — Progress tracking: save position, compute completion (90% or last 30s), course %.
 */
import { randomUUID } from "crypto";
import { prisma } from "@/server/db/prisma";
import {
  MAX_WATCH_DELTA_PER_PATCH,
  utcCalendarDate,
} from "@/server/home/learning-activity.service";

const COMPLETION_THRESHOLD_PERCENT = 0.9;
const COMPLETION_LAST_SECONDS = 30;

function shouldMarkCompleted(
  positionSeconds: number,
  durationSeconds: number
): boolean {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return false;
  const p = Math.max(0, positionSeconds);
  const d = durationSeconds;
  return p >= d * COMPLETION_THRESHOLD_PERCENT || p >= Math.max(0, d - COMPLETION_LAST_SECONDS);
}

export type LessonProgressRecord = {
  lessonId: string;
  lastPositionSeconds: number;
  completedAt: Date | null;
  watchSeconds: number;
};

/**
 * Get progress for a single lesson (for resume and UI).
 */
export async function getLessonProgress(
  userId: string,
  lessonId: string
): Promise<LessonProgressRecord | null> {
  const row = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
    select: {
      lessonId: true,
      lastPositionSeconds: true,
      completedAt: true,
      watchSeconds: true,
    },
  });
  if (!row) return null;
  return {
    lessonId: row.lessonId,
    lastPositionSeconds: row.lastPositionSeconds,
    completedAt: row.completedAt,
    watchSeconds: row.watchSeconds,
  };
}

export type SaveLessonProgressInput = {
  userId: string;
  lessonId: string;
  /** From the lesson-access grant, so the save does not look the lesson up again. */
  courseId: string;
  positionSeconds: number;
  durationSeconds?: number;
  /** Cumulative seconds watched for this lesson (monotonic client estimate, capped by duration). */
  watchedSecondsTotal?: number;
};

type SavedProgressRow = {
  lessonId: string;
  lastPositionSeconds: number;
  watchSeconds: number;
  completedAt: Date | null;
};

/**
 * Save position, mark completed when the threshold is met (90% or last 30s), and
 * credit watch time (bounded per request) into the daily aggregates.
 *
 * This is the busiest write in the app: every playing video calls it on a timer.
 * It is one SQL statement, so it costs one round trip and holds a connection for
 * a single query. The earlier version opened an interactive transaction (begin,
 * read, three upserts, commit), which pinned a pooled connection across six
 * round trips per heartbeat.
 *
 * `completed_at` keeps the first completion time; watching a finished lesson
 * again does not move the date.
 */
export async function saveLessonProgress(
  input: SaveLessonProgressInput
): Promise<LessonProgressRecord> {
  const { userId, lessonId, courseId } = input;
  const now = new Date();
  const day = utcCalendarDate(now);

  const position = Math.round(Math.max(0, input.positionSeconds));
  const duration =
    input.durationSeconds !== undefined ? Math.round(Math.max(0, input.durationSeconds)) : undefined;
  const completed = duration !== undefined && shouldMarkCompleted(position, duration);

  const creditsWatchTime = typeof input.watchedSecondsTotal === "number";
  let watched = creditsWatchTime ? Math.round(Math.max(0, input.watchedSecondsTotal!)) : 0;
  if (duration !== undefined && duration > 0) watched = Math.min(watched, duration);

  const rows = await prisma.$queryRaw<SavedProgressRow[]>`
    WITH previous AS (
      SELECT COALESCE(
        (SELECT "watch_seconds" FROM "lesson_progress"
          WHERE "user_id" = ${userId} AND "lesson_id" = ${lessonId}),
        0
      ) AS watch_seconds
    ),
    credit AS (
      SELECT
        previous.watch_seconds AS previous_watch,
        CASE
          WHEN ${creditsWatchTime}::boolean
            THEN LEAST(${MAX_WATCH_DELTA_PER_PATCH}::int, GREATEST(0, ${watched}::int - previous.watch_seconds))
          ELSE 0
        END AS delta
      FROM previous
    ),
    saved AS (
      INSERT INTO "lesson_progress"
        ("user_id", "lesson_id", "last_position_seconds", "watch_seconds", "completed_at", "updated_at")
      SELECT
        ${userId}, ${lessonId}, ${position}::int, credit.previous_watch + credit.delta,
        CASE WHEN ${completed}::boolean THEN ${now}::timestamp END, ${now}::timestamp
      FROM credit
      ON CONFLICT ("user_id", "lesson_id") DO UPDATE SET
        "last_position_seconds" = EXCLUDED."last_position_seconds",
        "watch_seconds" = GREATEST("lesson_progress"."watch_seconds", EXCLUDED."watch_seconds"),
        "completed_at" = COALESCE("lesson_progress"."completed_at", EXCLUDED."completed_at"),
        "updated_at" = EXCLUDED."updated_at"
      RETURNING "lesson_id", "last_position_seconds", "watch_seconds", "completed_at"
    ),
    day_total AS (
      INSERT INTO "user_learning_days"
        ("id", "user_id", "day", "watch_seconds_total", "created_at", "updated_at")
      SELECT ${randomUUID()}, ${userId}, ${day}::date, credit.delta, ${now}::timestamp, ${now}::timestamp
      FROM credit WHERE credit.delta > 0
      ON CONFLICT ("user_id", "day") DO UPDATE SET
        "watch_seconds_total" = "user_learning_days"."watch_seconds_total" + EXCLUDED."watch_seconds_total",
        "updated_at" = EXCLUDED."updated_at"
    ),
    course_day_total AS (
      INSERT INTO "user_course_learning_days"
        ("id", "user_id", "course_id", "day", "watch_seconds_total", "created_at", "updated_at")
      SELECT ${randomUUID()}, ${userId}, ${courseId}, ${day}::date, credit.delta, ${now}::timestamp, ${now}::timestamp
      FROM credit WHERE credit.delta > 0
      ON CONFLICT ("user_id", "course_id", "day") DO UPDATE SET
        "watch_seconds_total" = "user_course_learning_days"."watch_seconds_total" + EXCLUDED."watch_seconds_total",
        "updated_at" = EXCLUDED."updated_at"
    )
    SELECT
      "lesson_id" AS "lessonId",
      "last_position_seconds" AS "lastPositionSeconds",
      "watch_seconds" AS "watchSeconds",
      "completed_at" AS "completedAt"
    FROM saved`;

  const row = rows[0];
  if (!row) throw new Error("Lesson progress was not saved");
  return {
    lessonId: row.lessonId,
    lastPositionSeconds: Number(row.lastPositionSeconds),
    watchSeconds: Number(row.watchSeconds),
    completedAt: row.completedAt,
  };
}

export type ModuleProgressRecord = {
  moduleId: string;
  title: string;
  completedCount: number;
  totalCount: number;
  percent: number;
};

export type CourseProgressRecord = {
  courseId: string;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  modules: ModuleProgressRecord[];
  completedLessonIds: string[];
};

/**
 * Get course progress: completed lessons / total published lessons, and per-module breakdown.
 */
export async function getCourseProgress(
  userId: string,
  courseId: string
): Promise<CourseProgressRecord | null> {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      modules: {
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          title: true,
          lessons: {
            where: { published: true },
            orderBy: [{ order: "asc" }, { createdAt: "asc" }],
            select: { id: true },
          },
        },
      },
    },
  });
  if (!course) return null;

  const allLessonIds: string[] = [];
  const moduleLessonIds = course.modules.map((m) => {
    const ids = m.lessons.map((l) => l.id);
    allLessonIds.push(...ids);
    return { moduleId: m.id, title: m.title, lessonIds: ids };
  });

  if (allLessonIds.length === 0) {
    return {
      courseId: course.id,
      completedCount: 0,
      totalCount: 0,
      progressPercent: 100,
      completedLessonIds: [],
      modules: course.modules.map((m) => ({
        moduleId: m.id,
        title: m.title,
        completedCount: 0,
        totalCount: 0,
        percent: 100,
      })),
    };
  }

  const completedRows = await prisma.lessonProgress.findMany({
    where: {
      userId,
      lessonId: { in: allLessonIds },
      completedAt: { not: null },
    },
    select: { lessonId: true },
  });
  const completedLessonIds = completedRows.map((r) => r.lessonId);
  const completedSet = new Set(completedLessonIds);

  const modules: ModuleProgressRecord[] = moduleLessonIds.map(
    ({ moduleId, title, lessonIds }) => {
      const totalCount = lessonIds.length;
      const completedCount = lessonIds.filter((id) => completedSet.has(id)).length;
      const percent = totalCount === 0 ? 100 : (completedCount / totalCount) * 100;
      return {
        moduleId,
        title,
        completedCount,
        totalCount,
        percent: Math.round(percent * 100) / 100,
      };
    }
  );

  const totalCount = allLessonIds.length;
  const completedCount = completedSet.size;
  const progressPercent =
    totalCount === 0 ? 100 : (completedCount / totalCount) * 100;

  return {
    courseId: course.id,
    completedCount,
    totalCount,
    progressPercent: Math.round(progressPercent * 100) / 100,
    completedLessonIds,
    modules,
  };
}

export type TrackProgressRecord = {
  trackId: string;
  trackTitle: string;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
};

/**
 * Get track progress: completed lessons / total published lessons across all courses in the track.
 */
export async function getTrackProgress(
  userId: string,
  trackId: string
): Promise<TrackProgressRecord | null> {
  const track = await prisma.track.findUnique({
    where: { id: trackId, published: true },
    select: {
      id: true,
      title: true,
      courses: {
        where: { published: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: {
          modules: {
            orderBy: [{ order: "asc" }, { createdAt: "asc" }],
            select: {
              lessons: {
                where: { published: true },
                orderBy: [{ order: "asc" }, { createdAt: "asc" }],
                select: { id: true },
              },
            },
          },
        },
      },
    },
  });
  if (!track) return null;

  const allLessonIds: string[] = [];
  for (const course of track.courses) {
    for (const mod of course.modules) {
      for (const lesson of mod.lessons) {
        allLessonIds.push(lesson.id);
      }
    }
  }

  if (allLessonIds.length === 0) {
    return {
      trackId: track.id,
      trackTitle: track.title,
      completedCount: 0,
      totalCount: 0,
      progressPercent: 100,
    };
  }

  const completedRows = await prisma.lessonProgress.findMany({
    where: {
      userId,
      lessonId: { in: allLessonIds },
      completedAt: { not: null },
    },
    select: { lessonId: true },
  });
  const completedCount = completedRows.length;
  const totalCount = allLessonIds.length;
  const progressPercent =
    totalCount === 0 ? 100 : (completedCount / totalCount) * 100;

  return {
    trackId: track.id,
    trackTitle: track.title,
    completedCount,
    totalCount,
    progressPercent: Math.round(progressPercent * 100) / 100,
  };
}

export type CourseProgressSummary = {
  courseId: string;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
};

/**
 * Batch course progress for catalog views (e.g. track page cards).
 */
export async function getCourseProgressForCourses(
  userId: string,
  courseIds: string[]
): Promise<CourseProgressSummary[]> {
  if (courseIds.length === 0) return [];

  const results = await Promise.all(
    courseIds.map(async (courseId) => {
      const progress = await getCourseProgress(userId, courseId);
      if (!progress) {
        return {
          courseId,
          completedCount: 0,
          totalCount: 0,
          progressPercent: 0,
        };
      }
      return {
        courseId: progress.courseId,
        completedCount: progress.completedCount,
        totalCount: progress.totalCount,
        progressPercent: progress.progressPercent,
      };
    })
  );

  return results;
}
