/**
 * Aggregate learning progress for home / profile activity cards:
 * completed published lessons ÷ total published lessons across courses the user has started.
 */
import { prisma } from "@/server/db/prisma";

export async function getUserAggregateLearningProgressPercent(
  userId: string
): Promise<number> {
  // One statement. This used to run four queries for every course the learner had started.
  const rows = await prisma.$queryRaw<{ total: number; completed: number }[]>`
    SELECT COUNT(*)::int AS total, COUNT(own.completed_at)::int AS completed
    FROM courses c
    JOIN modules m ON m.course_id = c.id
    JOIN lessons l ON l.module_id = m.id AND l.published
    LEFT JOIN lesson_progress own ON own.lesson_id = l.id AND own.user_id = ${userId}
    WHERE c.published
      AND c.id IN (
        SELECT sm.course_id
        FROM lesson_progress lp
        JOIN lessons sl ON sl.id = lp.lesson_id
        JOIN modules sm ON sm.id = sl.module_id
        WHERE lp.user_id = ${userId}
      )
  `;

  const { total, completed } = rows[0] ?? { total: 0, completed: 0 };
  if (total === 0) return 0;
  return Math.min(100, Math.round((completed / total) * 100));
}
