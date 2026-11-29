import { SubmissionStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { AppError } from "@/server/lib/errors";
import { countDistinctLearners, countLearnersByCourse } from "@/server/content/course-learners";
import {
  certificatePath,
  issueCertificateForSubmission,
} from "@/server/certificates/certificate.service";

const ReviewSubmissionSchema = z.object({
  feedback: z.string().min(1).max(10_000),
  grade: z.number().int().min(0).max(100).optional(),
  status: z.enum(["REVIEWED", "NEEDS_CHANGES"]),
});

/** Most recent first; the mentor pages do not paginate yet. */
const MAX_LISTED_SUBMISSIONS = 500;

function mentorCourseWhere(mentorId: string) {
  return { mentorId };
}

function mentorSubmissionWhere(mentorId: string, courseId?: string) {
  return {
    assignment: {
      course: {
        mentorId,
        ...(courseId ? { id: courseId } : {}),
      },
    },
  };
}

export async function mentorListCourses(mentorId: string) {
  const courses = await prisma.course.findMany({
    where: mentorCourseWhere(mentorId),
    select: { id: true, title: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  const courseIds = courses.map((c) => c.id);
  const [learners, pendingRows] = await Promise.all([
    countLearnersByCourse(courseIds),
    prisma.assignment.findMany({
      where: { courseId: { in: courseIds } },
      select: {
        courseId: true,
        _count: { select: { submissions: { where: { status: SubmissionStatus.SUBMITTED } } } },
      },
    }),
  ]);
  const pending = new Map(pendingRows.map((row) => [row.courseId, row._count.submissions]));

  return courses.map((course) => ({
    ...course,
    attendeeCount: learners.get(course.id) ?? 0,
    pendingSubmissions: pending.get(course.id) ?? 0,
  }));
}

export async function mentorGetDashboardStats(mentorId: string) {
  const courses = await prisma.course.findMany({
    where: mentorCourseWhere(mentorId),
    select: { id: true },
  });
  const courseIds = courses.map((c) => c.id);

  const [pendingSubmissions, reviewedThisWeek, totalLearners] = await Promise.all([
    prisma.submission.count({
      where: {
        status: SubmissionStatus.SUBMITTED,
        ...mentorSubmissionWhere(mentorId),
      },
    }),
    prisma.submission.count({
      where: {
        status: SubmissionStatus.REVIEWED,
        updatedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        ...mentorSubmissionWhere(mentorId),
      },
    }),
    countDistinctLearners(courseIds),
  ]);

  return {
    courseCount: courses.length,
    totalLearners,
    pendingSubmissions,
    reviewedThisWeek,
  };
}

export async function mentorGetCourseDetail(mentorId: string, courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, ...mentorCourseWhere(mentorId) },
    select: { id: true, title: true },
  });
  if (!course) throw new AppError("NOT_FOUND", 404, "Course not found");

  const learnersWithProgress = await prisma.lessonProgress.findMany({
    where: {
      lesson: { published: true, module: { courseId } },
    },
    select: { userId: true },
    distinct: ["userId"],
  });

  const learnerIds = learnersWithProgress.map((r) => r.userId);
  const learners = learnerIds.length
    ? await prisma.user.findMany({
        where: { id: { in: learnerIds } },
        select: { id: true, name: true, email: true },
        orderBy: [{ name: "asc" }, { email: "asc" }],
      })
    : [];

  const submissions = await mentorListSubmissions(mentorId, { courseId });

  return { course, learners, submissions };
}

export async function mentorListSubmissions(
  mentorId: string,
  filters?: { status?: SubmissionStatus; courseId?: string }
) {
  return prisma.submission.findMany({
    where: {
      ...mentorSubmissionWhere(mentorId, filters?.courseId),
      ...(filters?.status ? { status: filters.status } : {}),
    },
    orderBy: [{ updatedAt: "desc" }],
    take: MAX_LISTED_SUBMISSIONS,
    select: {
      id: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      user: { select: { id: true, name: true, email: true } },
      assignment: {
        select: {
          title: true,
          course: { select: { id: true, title: true } },
        },
      },
    },
  });
}

export async function mentorGetSubmission(mentorId: string, submissionId: string) {
  const submission = await prisma.submission.findFirst({
    where: { id: submissionId, ...mentorSubmissionWhere(mentorId) },
    include: {
      user: { select: { id: true, name: true, email: true } },
      files: { select: { id: true, fileKey: true, mime: true, size: true, createdAt: true } },
      assignment: {
        select: {
          id: true,
          title: true,
          instructions: true,
          course: { select: { id: true, title: true } },
        },
      },
    },
  });
  if (!submission) throw new AppError("NOT_FOUND", 404, "Submission not found");
  return submission;
}

export async function mentorReviewSubmission(
  mentorId: string,
  submissionId: string,
  input: unknown
) {
  const existing = await prisma.submission.findFirst({
    where: { id: submissionId, ...mentorSubmissionWhere(mentorId) },
    select: { id: true },
  });
  if (!existing) throw new AppError("NOT_FOUND", 404, "Submission not found");
  return reviewSubmissionCore(submissionId, input);
}

/** Admins can review any submission, not only those of their own courses. */
export async function adminReviewSubmission(submissionId: string, input: unknown) {
  const existing = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: { id: true },
  });
  if (!existing) throw new AppError("NOT_FOUND", 404, "Submission not found");
  return reviewSubmissionCore(submissionId, input);
}

async function reviewSubmissionCore(submissionId: string, input: unknown) {
  const data = ReviewSubmissionSchema.parse(input);

  // A review marked REVIEWED issues the course certificate. Only work the learner
  // has actually handed in may be reviewed; otherwise an unfinished draft could
  // be approved and certified.
  const current = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: { status: true },
  });
  if (!current) throw new AppError("NOT_FOUND", 404, "Submission not found");
  if (current.status === SubmissionStatus.DRAFT) {
    throw new AppError("BAD_REQUEST", 400, "This submission has not been sent for review yet");
  }
  const updated = await prisma.submission.update({
    where: { id: submissionId },
    data: {
      instructorFeedback: data.feedback,
      grade: data.grade ?? null,
      status: data.status,
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
      files: { select: { id: true, fileKey: true, mime: true, size: true } },
      assignment: {
        select: {
          title: true,
          course: { select: { id: true, title: true } },
        },
      },
    },
  });

  const courseId = updated.assignment.course?.id;
  const certificate =
    data.status === "REVIEWED" && courseId
      ? await issueCertificateForSubmission(updated.id)
      : null;

  if (updated.user.email && courseId) {
    const { getAppBaseUrl, sendLearnerCapstoneReviewedEmail } = await import(
      "@/server/email/resend.client"
    );
    const baseUrl = getAppBaseUrl();
    const feedbackUrl = `${baseUrl}/course-access/${courseId}#final-assignment`;
    void sendLearnerCapstoneReviewedEmail({
      to: updated.user.email,
      courseTitle: updated.assignment.course?.title ?? "your course",
      assignmentTitle: updated.assignment.title,
      feedback: data.feedback,
      grade: data.grade ?? null,
      feedbackUrl,
      certificateUrl: certificate ? `${baseUrl}${certificatePath(certificate.code)}` : null,
    }).catch((err) => console.error("[email] learner notify failed:", err));
  }

  return { ...updated, certificateCode: certificate?.code ?? null };
}

/** Messages left on the mentor's account when a learner submits. */
export async function mentorListSubmissionMessages(mentorUserId: string, limit = 30) {
  return prisma.message.findMany({
    where: {
      senderId: { not: mentorUserId },
      thread: {
        type: "COURSE",
        participants: { some: { userId: mentorUserId } },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      body: true,
      createdAt: true,
      sender: { select: { name: true, email: true } },
      thread: { select: { course: { select: { title: true } } } },
    },
  });
}

export async function mentorOwnsSubmissionCourse(mentorId: string, submissionId: string) {
  const row = await prisma.submission.findFirst({
    where: { id: submissionId, ...mentorSubmissionWhere(mentorId) },
    select: { id: true },
  });
  return Boolean(row);
}
