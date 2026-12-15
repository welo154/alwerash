/**
 * Distinct learners with progress in each course, counted in the database.
 *
 * The previous version fetched every learner id for every course and counted the
 * rows in Node, one query per course. That grows with the number of learners;
 * this is one grouped query whatever the size.
 */
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";

export async function countLearnersByCourse(courseIds: string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (courseIds.length === 0) return counts;

  const rows = await prisma.$queryRaw<{ course_id: string; learners: bigint }[]>`
    SELECT m."course_id", COUNT(DISTINCT lp."user_id")::bigint AS learners
    FROM "lesson_progress" lp
    JOIN "lessons" l ON l."id" = lp."lesson_id" AND l."published" = true
    JOIN "modules" m ON m."id" = l."module_id"
    WHERE m."course_id" IN (${Prisma.join(courseIds)})
    GROUP BY m."course_id"`;
  for (const row of rows) counts.set(row.course_id, Number(row.learners));
  return counts;
}

/** Distinct learners across all the given courses; someone in two courses counts once. */
export async function countDistinctLearners(courseIds: string[]): Promise<number> {
  if (courseIds.length === 0) return 0;
  const rows = await prisma.$queryRaw<{ learners: bigint }[]>`
    SELECT COUNT(DISTINCT lp."user_id")::bigint AS learners
    FROM "lesson_progress" lp
    JOIN "lessons" l ON l."id" = lp."lesson_id" AND l."published" = true
    JOIN "modules" m ON m."id" = l."module_id"
    WHERE m."course_id" IN (${Prisma.join(courseIds)})`;
  return Number(rows[0]?.learners ?? 0);
}
