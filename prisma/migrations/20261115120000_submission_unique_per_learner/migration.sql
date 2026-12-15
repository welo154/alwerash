-- One submission per learner per assignment.
--
-- If this fails with "could not create unique index", duplicate rows already
-- exist. List them with:
--   SELECT assignment_id, user_id, COUNT(*) FROM submissions
--   GROUP BY 1, 2 HAVING COUNT(*) > 1;
-- keep the row you want for each pair, delete the others, and deploy again.
DROP INDEX IF EXISTS "submissions_assignment_id_idx";
CREATE UNIQUE INDEX "submissions_assignment_id_user_id_key" ON "submissions"("assignment_id", "user_id");

-- The mentor and admin review queues filter by status and sort by last update.
CREATE INDEX "submissions_status_updated_at_idx" ON "submissions"("status", "updated_at");
