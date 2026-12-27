import { cache } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readLiveSession } from "@/server/auth/live-session";
import { CoursePreviewExperience } from "./CoursePreviewExperience";
import { CourseComingSoonPanel } from "@/components/course/CourseComingSoonPanel";
import { RelatedClassesSection } from "./RelatedClassesSection";
import {
  courseRequirementItems,
  formatCourseDurationLabel,
  formatCourseRatingLabel,
  initialsFromName,
} from "./course-page-helpers";
import {
  getFreeLessonIds,
  getLockedLessonRedirect,
  privateCoursePath,
  publicCoursePath,
} from "@/lib/course-access";
import {
  publicGetCourseById,
  publicGetFreePreviewVideos,
  publicGetSimilarCourses,
  publicListFeaturedCourses,
} from "@/server/content/public.service";
import { hasActiveSubscription } from "@/server/subscription/access.service";
import { AppError } from "@/server/lib/errors";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, courseJsonLd, NOINDEX, pageMetadata } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";
import { CourseBreadcrumb } from "./CourseBreadcrumb";
import { CourseSectionRule } from "./CourseSectionRule";
import { DesktopLeftColumn } from "./DesktopLeftColumn";
import { LocalizedText } from "@/components/i18n/LocalizedText";
import { Tr } from "@/components/i18n/Tr";
import { LandingEverythingInOneSection } from "@/components/landing/LandingEverythingInOneSection";
import { StudentsRatingWorkSection } from "@/components/students/StudentsRatingWorkSection";
import { publicListStudentStories } from "@/server/content/student-stories.service";

const pangeaVar = localFont({
  src: "../../../../public/fonts/FwTRIAL-PangeaVAR.woff2",
  display: "swap",
  weight: "100 900",
  style: "normal",
});

// Shared by the metadata and the page, so each request reads the course once.
const loadCourse = cache(publicGetCourseById);

function courseAboutText(course: { title: string; summary: string | null }): string {
  return (
    course.summary?.trim() ||
    `Learn ${course.title} with step-by-step lessons designed to build practical skills from the ground up.`
  );
}

export async function generateMetadata({ params }: { params: Promise<{ courseId: string }> }): Promise<Metadata> {
  const { courseId } = await params;
  try {
    const course = await loadCourse(courseId);
    return pageMetadata({
      title: /course$/i.test(course.title.trim()) ? course.title.trim() : `${course.title.trim()} Course`,
      description: courseAboutText(course),
      path: publicCoursePath(course.id),
      image: course.coverImage,
    });
  } catch (error) {
    if (error instanceof AppError && error.code === "NOT_FOUND") return { title: "Course not found", robots: NOINDEX };
    throw error;
  }
}

export default async function PublicCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;

  const live = await readLiveSession();
  const session = live.state === "active" ? live.session : null;
  const userId = session?.user?.id;
  const isLoggedIn = Boolean(userId);
  const roles = (session?.user as { roles?: string[] } | undefined)?.roles ?? [];
  const hasSubscription =
    isLoggedIn && (roles.includes("ADMIN") || (await hasActiveSubscription(userId!)));
  const viewerAccess = { isLoggedIn, hasSubscription };

  let course;
  try {
    course = await loadCourse(courseId);
  } catch (error) {
    if (error instanceof AppError && error.code === "NOT_FOUND") notFound();
    throw error;
  }

  const lessonCount = course.modules.reduce((acc, module) => acc + module.lessons.length, 0);
  const instructorName = course.instructorName?.trim() || "Instructor";
  const instructorRole = course.track?.title?.trim() || "Course instructor";
  const instructorInitials = initialsFromName(instructorName);
  const instructorImage = course.instructorImage?.trim() || null;
  const durationLabel = formatCourseDurationLabel(course.totalDurationMinutes, lessonCount);
  const durationMinsLabel = durationLabel.replace(/(\d+)m\b/g, "$1mins");
  const ratingLabel = formatCourseRatingLabel(course.rating);
  const aboutText = courseAboutText(course);
  const requirementItems = courseRequirementItems(course.requirements);

  const isComingSoon = Boolean(course.comingSoon);
  const [relatedCourses, studentStories] = await Promise.all([
    course.track?.slug != null
      ? publicGetSimilarCourses(course.id, course.track.slug, 8)
      : publicListFeaturedCourses(9).then((items) =>
          items.filter((item) => item.id !== course.id).slice(0, 8)
        ),
    isComingSoon ? Promise.resolve(null) : publicListStudentStories(),
  ]);

  const relatedCards = relatedCourses.map((related) => ({
    id: related.id,
    href: publicCoursePath(related.id),
    title: related.title.trim(),
    titleAr: related.titleAr,
    authorLabel: related.instructorName?.trim() || "Instructor",
    authorLabelAr: related.instructorNameAr,
    tagPrimary: (related.track?.title ?? "COURSE").toUpperCase(),
    typeLabel: related.typeLabel,
    coverImageSrc: related.coverImage,
    comingSoon: related.comingSoon,
  }));

  const freeLessonIds = isComingSoon ? [] : getFreeLessonIds(course.modules);
  const trialVideos = isComingSoon ? [] : await publicGetFreePreviewVideos(course.id);
  const subscribeHref = getLockedLessonRedirect(course.id, viewerAccess);
  const fullCourseHref = privateCoursePath(course.id);

  return (
    <main className="mx-auto w-full max-w-[1440px] pb-[80px] max-[743px]:pt-[12px] max-lg:pb-0 min-[744px]:max-lg:pt-0 lg:pt-[28px]">
      <JsonLd
        data={courseJsonLd(getSiteUrl(), {
          title: course.title,
          description: aboutText,
          path: publicCoursePath(course.id),
          image: course.coverImage,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd(getSiteUrl(), [
          { name: "Home", path: "/" },
          { name: "Courses", path: "/course" },
          { name: course.title, path: publicCoursePath(course.id) },
        ])}
      />
      <CourseBreadcrumb
        courseTitle={course.title}
        courseTitleAr={course.titleAr}
        fontFamily={pangeaVar.style.fontFamily}
      />

      <div className="mx-auto w-full max-[743px]:max-w-[393px] min-[744px]:max-lg:max-w-[744px] max-lg:overflow-x-clip">
      <div className="max-lg:flex max-lg:flex-col max-lg:items-stretch max-lg:pl-[30px] max-[743px]:ar:pl-0 max-[743px]:ar:pr-[30px] max-[743px]:ar:[direction:rtl] min-[744px]:max-lg:ar:pl-0 min-[744px]:max-lg:ar:pr-[30px] min-[744px]:max-lg:ar:[direction:rtl]">
      <div
        className={`mt-[15px] flex items-start gap-[80px] max-lg:contents ${
          isComingSoon ? "lg:mt-[65px]" : "lg:mt-[42px]"
        }`}
      >
        <DesktopLeftColumn>
          {isComingSoon ? (
            <div className="max-lg:order-1 max-[743px]:mt-[15px] min-[744px]:max-lg:mt-[41px] min-[744px]:max-lg:ms-[31px]">
              <CourseComingSoonPanel
                courseTitle={course.title}
                courseTitleAr={course.titleAr}
                instructorName={instructorName}
                instructorNameAr={course.instructorNameAr}
                instructorRole={instructorRole}
                instructorRoleAr={course.track?.titleAr}
                description={aboutText}
                fontFamily={pangeaVar.style.fontFamily}
              />
            </div>
          ) : (
            <>
          <h1
            className="m-0 w-[334px] max-w-full text-[18px] font-medium max-[743px]:mt-[15px] max-[743px]:en:w-[334px] max-[743px]:en:text-[18px] max-[743px]:en:font-medium max-lg:order-1 min-[744px]:max-lg:mt-[41px] min-[744px]:max-lg:ms-[31px] min-[744px]:max-lg:w-auto min-[744px]:max-lg:text-[24px] lg:w-full lg:text-[36px] lg:ar:text-right lg:ar:text-[32px]"
            style={{
              color: "var(--Black, #000)",
              fontFamily: pangeaVar.style.fontFamily,
              fontStyle: "normal",
              fontWeight: 500,
              fontVariationSettings: '"wght" 500',
              lineHeight: "normal",
            }}
          >
            <LocalizedText en={course.title} ar={course.titleAr} />
          </h1>

            <CoursePreviewExperience
              coverImage={course.coverImage}
              trials={trialVideos}
              courseId={course.id}
              fontFamily={pangeaVar.style.fontFamily}
              modules={course.modules}
              totalDurationMinutes={course.totalDurationMinutes}
              freeLessonIds={freeLessonIds}
              viewerAccess={viewerAccess}
            />
            </>
          )}

          {isComingSoon ? null : hasSubscription ? (
            <div className="mt-[40px] w-full max-lg:order-6 min-[744px]:max-lg:ms-[31px]">
              <Link
                href={fullCourseHref}
                className="inline-flex h-[56px] items-center justify-center rounded-[8px] border border-black bg-[#004B3C] px-8 text-[24px] font-bold text-white transition-opacity hover:opacity-90"
                style={{ fontFamily: pangeaVar.style.fontFamily }}
              >
                <Tr>Go to full course</Tr>
              </Link>
              <CourseSectionRule />
            </div>
          ) : (
            <div className="mt-[40px] w-full max-lg:order-6">
              <Link
                href={subscribeHref}
                className="inline-flex h-[56px] items-center justify-center rounded-[8px] border border-black bg-[#EA83F0] px-8 text-[24px] font-bold text-black transition-opacity hover:opacity-90"
                style={{ fontFamily: pangeaVar.style.fontFamily }}
              >
                <Tr>Subscribe to unlock all lessons</Tr>
              </Link>
              <CourseSectionRule />
            </div>
          )}
        </DesktopLeftColumn>

        <div className="w-[363px] shrink-0 max-lg:contents lg:ar:[direction:rtl]">
          <div className="max-lg:order-3 max-[743px]:mt-[31px] max-[743px]:-ml-[30px] max-[743px]:ar:ml-0 max-[743px]:ar:-mr-[30px] max-[743px]:flex max-[743px]:w-[calc(100%+30px)] max-[743px]:justify-center min-[744px]:max-lg:ms-[31px] min-[744px]:max-lg:mt-[57px]">
          <aside
            className="overflow-hidden rounded-none border bg-transparent max-[743px]:box-border max-[743px]:flex max-[743px]:h-[306px] max-[743px]:w-[334px] max-[743px]:flex-col min-[744px]:max-lg:box-border min-[744px]:max-lg:flex min-[744px]:max-lg:h-[426.892px] min-[744px]:max-lg:w-[621.999px] min-[744px]:max-lg:flex-col"
            style={{ borderColor: "rgba(0, 0, 0, 0.6)" }}
            aria-label="Course details right section"
          >
            <div className="box-border flex h-[66px] items-center border-b border-black/60 max-[743px]:ps-[12px] min-[744px]:max-lg:h-[121px] min-[744px]:max-lg:items-start min-[744px]:max-lg:px-[22px] min-[744px]:max-lg:pt-[30px] lg:h-auto lg:px-[30px] lg:pb-[27px] lg:pt-[35px]">
              <div
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-black bg-white text-[12px] font-semibold min-[744px]:max-lg:h-[63px] min-[744px]:max-lg:w-[63px] min-[744px]:max-lg:text-[24px] lg:h-[63px] lg:w-[63px] lg:text-[24px]"
                aria-hidden
                style={{
                  color: "var(--Black, #000)",
                  fontFamily: pangeaVar.style.fontFamily,
                }}
              >
                {instructorInitials}
              </div>
              <div className="ms-[9px] min-w-0 min-[744px]:max-lg:ms-[16px] lg:ms-[16px]">
                <p
                  className="m-0 text-[18px] font-semibold min-[744px]:max-lg:text-[24px] lg:text-[24px] lg:ar:text-right"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontStyle: "normal",
                    fontWeight: 600,
                    fontVariationSettings: '"wght" 600',
                    lineHeight: "normal",
                  }}
                >
                  <LocalizedText en={instructorName} ar={course.instructorNameAr} uppercase />
                </p>
                <p
                  className="m-0 text-[16px] min-[744px]:max-lg:text-[24px] lg:text-[24px] lg:ar:text-right"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontStyle: "normal",
                    fontWeight: 400,
                    fontVariationSettings: '"wght" 400',
                    lineHeight: "normal",
                    opacity: 0.6,
                  }}
                >
                  {course.track?.titleAr ? (
                    <LocalizedText en={instructorRole} ar={course.track?.titleAr} />
                  ) : (
                    <Tr>{instructorRole}</Tr>
                  )}
                </p>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 max-lg:divide-x max-lg:divide-black/60 lg:block">
            <div className="border-black/60 max-lg:w-1/2 min-[744px]:max-lg:box-border min-[744px]:max-lg:flex min-[744px]:max-lg:flex-col min-[744px]:max-lg:ps-[24px] min-[744px]:max-lg:pe-[27px] min-[744px]:max-lg:pt-[30px] lg:relative lg:border-b lg:px-[30px] lg:pb-[115px] lg:pt-[20px]">
              <h4
                className="m-0 mt-[15px] text-[16px] font-medium max-[743px]:ms-[12px] min-[744px]:max-lg:mt-0 min-[744px]:max-lg:text-[20px] lg:mt-0 lg:text-[24px] lg:ar:text-right"
                style={{
                  color: "var(--Black, #000)",
                  fontFamily: pangeaVar.style.fontFamily,
                  fontStyle: "normal",
                  fontWeight: 500,
                  fontVariationSettings: '"wght" 500',
                  lineHeight: "normal",
                }}
              >
                <Tr>Class details</Tr>
              </h4>

              <div className="mt-[21px] flex flex-col gap-[11px] max-[743px]:ms-[12px] max-[743px]:me-[11px] min-[744px]:max-lg:mt-[25px] min-[744px]:max-lg:gap-[16px] lg:hidden">
                <div className="flex items-center justify-between">
                  <span
                    className="text-[16px] font-normal min-[744px]:max-lg:text-[20px]"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily: pangeaVar.style.fontFamily,
                      fontStyle: "normal",
                      lineHeight: "normal",
                    }}
                  >
                    <Tr>Level</Tr>
                  </span>
                  <span
                    className="text-[16px] font-medium min-[744px]:max-lg:text-[20px]"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily: pangeaVar.style.fontFamily,
                      fontStyle: "normal",
                      lineHeight: "normal",
                    }}
                  >
                    <Tr>Beginner</Tr>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className="text-[16px] font-normal min-[744px]:max-lg:text-[20px]"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily: pangeaVar.style.fontFamily,
                      fontStyle: "normal",
                      lineHeight: "normal",
                    }}
                  >
                    <Tr>Rating</Tr>
                  </span>
                  <span className="inline-flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="14" viewBox="0 0 29 26" fill="none" aria-hidden className="h-[14px] w-[16px] min-[744px]:max-lg:h-[17px] min-[744px]:max-lg:w-[19px]">
                      <path
                        d="M8.1048 11.8499L13.3886 1.5C14.4397 1.5 15.4476 1.86348 16.1908 2.51048C16.934 3.15747 17.3515 4.03499 17.3515 4.94998V9.54995H24.8282C25.2111 9.54617 25.5904 9.61493 25.9398 9.75145C26.2893 9.88797 26.6004 10.089 26.8517 10.3406C27.103 10.5922 27.2885 10.8883 27.3952 11.2085C27.502 11.5287 27.5276 11.8653 27.4701 12.1949L25.6472 22.5449C25.5516 23.0933 25.2316 23.5932 24.7461 23.9525C24.2606 24.3117 23.6424 24.5061 23.0052 24.4999H8.1048M8.1048 11.8499V24.4999M8.1048 11.8499H4.14192C3.44124 11.8499 2.76926 12.0923 2.2738 12.5236C1.77834 12.9549 1.5 13.5399 1.5 14.1499V22.1999C1.5 22.8099 1.77834 23.3949 2.2738 23.8262C2.76926 24.2575 3.44124 24.4999 4.14192 24.4999H8.1048"
                        stroke="var(--sds-color-icon-default-default, #1E1E1E)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span
                      className="ms-[6px] text-[16px] font-medium min-[744px]:max-lg:text-[20px]"
                      style={{
                        color: "var(--Black, #000)",
                        fontFamily: pangeaVar.style.fontFamily,
                        fontStyle: "normal",
                        lineHeight: "normal",
                      }}
                    >
                      {ratingLabel}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className="text-[16px] font-normal min-[744px]:max-lg:text-[20px]"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily: pangeaVar.style.fontFamily,
                      fontStyle: "normal",
                      lineHeight: "normal",
                    }}
                  >
                    <Tr>Duration</Tr>
                  </span>
                  <span className="inline-flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 28 28" fill="none" aria-hidden className="h-[16px] w-[16px] min-[744px]:max-lg:h-[20px] min-[744px]:max-lg:w-[20px]">
                      <path
                        d="M14 6.5V14L19 16.5M26.5 14C26.5 20.9036 20.9036 26.5 14 26.5C7.09644 26.5 1.5 20.9036 1.5 14C1.5 7.09644 7.09644 1.5 14 1.5C20.9036 1.5 26.5 7.09644 26.5 14Z"
                        stroke="var(--sds-color-icon-default-default, #1E1E1E)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span
                      className="ms-[6px] text-[16px] font-medium min-[744px]:max-lg:text-[20px]"
                      style={{
                        color: "var(--Black, #000)",
                        fontFamily: pangeaVar.style.fontFamily,
                        fontStyle: "normal",
                        lineHeight: "normal",
                      }}
                    >
                      {durationMinsLabel}
                    </span>
                  </span>
                </div>
              </div>

              <div className="mt-[24px] hidden max-[743px]:ms-[12px] max-[743px]:block">
                <div className="relative h-[28.732px] w-[45.67px]">
                  {(
                    [
                      { initials: "AM", fill: "#FFFFFF", left: 0 },
                      { initials: "RK", fill: "#89F496", left: 8.47 },
                      { initials: "YT", fill: "#66E0F2", left: 16.94 },
                    ] as const
                  ).map((avatar) => (
                    <svg
                      key={avatar.initials}
                      xmlns="http://www.w3.org/2000/svg"
                      width={28.732}
                      height={28.732}
                      viewBox="0 0 41 41"
                      fill="none"
                      className="absolute top-0"
                      style={{ insetInlineStart: avatar.left }}
                      aria-hidden
                    >
                      <path
                        d="M20.5 40.5C31.5457 40.5 40.5 31.5457 40.5 20.5C40.5 9.4543 31.5457 0.5 20.5 0.5C9.4543 0.5 0.5 9.4543 0.5 20.5C0.5 31.5457 9.4543 40.5 20.5 40.5Z"
                        fill={avatar.fill}
                        stroke="black"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <text
                        x="20.5"
                        y="21"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#000"
                        style={{
                          fontFamily: pangeaVar.style.fontFamily,
                          fontSize: 14,
                          fontWeight: 500,
                        }}
                      >
                        {avatar.initials}
                      </text>
                    </svg>
                  ))}
                </div>
                <p
                  className="mb-0 mt-[6.27px]"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontSize: "14px",
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "normal",
                  }}
                >
                  <Tr>Join</Tr> <span style={{ fontStyle: "italic" }}>+24</span> <Tr>Learners</Tr>
                </p>
              </div>
              <div className="mt-auto hidden items-center justify-between pb-[20px] min-[744px]:max-lg:flex">
                <div className="relative h-[54.258px] w-[86px] shrink-0">
                  {(
                    [
                      { initials: "AM", fill: "#FFFFFF", left: 0 },
                      { initials: "RK", fill: "#89F496", left: 16 },
                      { initials: "YT", fill: "#66E0F2", left: 32 },
                    ] as const
                  ).map((avatar) => (
                    <svg
                      key={`tablet-${avatar.initials}`}
                      xmlns="http://www.w3.org/2000/svg"
                      width={54.258}
                      height={54.258}
                      viewBox="0 0 41 41"
                      fill="none"
                      className="absolute top-0"
                      style={{ insetInlineStart: avatar.left }}
                      aria-hidden
                    >
                      <path
                        d="M20.5 40.5C31.5457 40.5 40.5 31.5457 40.5 20.5C40.5 9.4543 31.5457 0.5 20.5 0.5C9.4543 0.5 0.5 9.4543 0.5 20.5C0.5 31.5457 9.4543 40.5 20.5 40.5Z"
                        fill={avatar.fill}
                        stroke="black"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <text
                        x="20.5"
                        y="21"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#000"
                        style={{
                          fontFamily: pangeaVar.style.fontFamily,
                          fontSize: 14,
                          fontWeight: 500,
                        }}
                      >
                        {avatar.initials}
                      </text>
                    </svg>
                  ))}
                </div>
                <p
                  className="mb-0 mt-0 text-right"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontSize: "20px",
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "normal",
                  }}
                >
                  <Tr>Join</Tr>{" "}
                  <span style={{ fontStyle: "italic", fontWeight: 400 }}>+24</span>{" "}
                  <Tr>Learners</Tr>
                </p>
              </div>
              <div className="hidden lg:block">
              <div className="mt-[20px] flex items-center justify-between">
                <span style={{ fontFamily: pangeaVar.style.fontFamily, fontSize: "24px", fontWeight: 400, fontVariationSettings: '"wght" 400', textAlign: "right" }}><Tr>Level</Tr></span>
                <span style={{ fontFamily: pangeaVar.style.fontFamily, fontSize: "24px", fontWeight: 500, fontVariationSettings: '"wght" 500', textAlign: "right" }}><Tr>Beginner</Tr></span>
              </div>
              <div className="mt-[24px] flex items-center justify-between">
                <span style={{ fontFamily: pangeaVar.style.fontFamily, fontSize: "24px", fontWeight: 400, fontVariationSettings: '"wght" 400', textAlign: "right" }}><Tr>Rating</Tr></span>
                <span className="inline-flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="26" height="23" viewBox="0 0 29 26" fill="none" aria-hidden>
                    <path
                      d="M8.1048 11.8499L13.3886 1.5C14.4397 1.5 15.4476 1.86348 16.1908 2.51048C16.934 3.15747 17.3515 4.03499 17.3515 4.94998V9.54995H24.8282C25.2111 9.54617 25.5904 9.61493 25.9398 9.75145C26.2893 9.88797 26.6004 10.089 26.8517 10.3406C27.103 10.5922 27.2885 10.8883 27.3952 11.2085C27.502 11.5287 27.5276 11.8653 27.4701 12.1949L25.6472 22.5449C25.5516 23.0933 25.2316 23.5932 24.7461 23.9525C24.2606 24.3117 23.6424 24.5061 23.0052 24.4999H8.1048M8.1048 11.8499V24.4999M8.1048 11.8499H4.14192C3.44124 11.8499 2.76926 12.0923 2.2738 12.5236C1.77834 12.9549 1.5 13.5399 1.5 14.1499V22.1999C1.5 22.8099 1.77834 23.3949 2.2738 23.8262C2.76926 24.2575 3.44124 24.4999 4.14192 24.4999H8.1048"
                      stroke="var(--sds-color-icon-default-default, #1E1E1E)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="ms-[6px]" style={{ fontFamily: pangeaVar.style.fontFamily, fontSize: "24px", fontWeight: 500 }}>
                    {ratingLabel}
                  </span>
                </span>
              </div>
              <div className="mt-[24px] flex items-center justify-between">
                <span style={{ fontFamily: pangeaVar.style.fontFamily, fontSize: "24px", fontWeight: 400, fontVariationSettings: '"wght" 400', textAlign: "right" }}><Tr>Duration</Tr></span>
                <span className="inline-flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 28 28" fill="none" aria-hidden>
                    <path
                      d="M14 6.5V14L19 16.5M26.5 14C26.5 20.9036 20.9036 26.5 14 26.5C7.09644 26.5 1.5 20.9036 1.5 14C1.5 7.09644 7.09644 1.5 14 1.5C20.9036 1.5 26.5 7.09644 26.5 14Z"
                      stroke="var(--sds-color-icon-default-default, #1E1E1E)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="ms-[6px]" style={{ fontFamily: pangeaVar.style.fontFamily, fontSize: "24px", fontWeight: 500 }}>
                    {durationMinsLabel}
                  </span>
                </span>
              </div>

              </div>
              <div className="absolute bottom-[31px] start-[28px] hidden h-[54.258px] w-[281px] lg:block">
                {(
                  [
                    { initials: "AS", src: "/course/learner-avatar-as.svg", left: 0 },
                    { initials: "MA", src: "/course/learner-avatar-ma.svg", left: 20.347 },
                    { initials: "FM", src: "/course/learner-avatar-fm.svg", left: 42.05 },
                  ] as const
                ).map((avatar) => (
                  <div
                    key={avatar.initials}
                    className="absolute top-0 h-[54.258px] w-[54.258px]"
                    style={{ insetInlineStart: avatar.left }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={avatar.src}
                      alt=""
                      width={55.2584}
                      height={55.2584}
                      className="absolute max-w-none"
                      style={{ left: -0.5, top: -0.5 }}
                      aria-hidden
                    />
                    <span
                      className="absolute inset-0 flex items-center justify-center"
                      style={{
                        color: "var(--Black, #000)",
                        fontFamily: pangeaVar.style.fontFamily,
                        fontSize: "24px",
                        fontStyle: "normal",
                        fontWeight: 600,
                        fontVariationSettings: '"wght" 600',
                        lineHeight: "normal",
                      }}
                    >
                      {avatar.initials}
                    </span>
                  </div>
                ))}
                <p
                  className="absolute m-0 whitespace-nowrap"
                  style={{
                    insetInlineStart: 104,
                    top: 12,
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontSize: "24px",
                    fontStyle: "normal",
                    fontWeight: 400,
                    fontVariationSettings: '"wght" 400',
                    lineHeight: "normal",
                  }}
                >
                  <span className="ar:hidden">
                    <Tr>Join</Tr><span style={{ fontStyle: "italic" }}>+24</span> <Tr>Learners</Tr>
                  </span>
                  <span className="hidden ar:inline">
                    انضم إلى <span style={{ fontStyle: "italic" }}>+24</span> متعلم
                  </span>
                </p>
              </div>
            </div>

            <div className="max-lg:flex max-lg:w-1/2 max-lg:flex-col lg:px-[30px] lg:pb-[30px] lg:pt-[20px]">
              <div className="flex min-h-0 flex-1 flex-col lg:hidden min-[744px]:max-lg:box-border min-[744px]:max-lg:ps-[20px] min-[744px]:max-lg:pt-[30px]">
                <h4
                  className="m-0 mt-[15px] text-[16px] font-medium max-[743px]:ms-[11px] min-[744px]:max-lg:mt-0 min-[744px]:max-lg:text-[20px]"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontStyle: "normal",
                    fontWeight: 500,
                    lineHeight: "normal",
                  }}
                >
                  <Tr>Skills you’ll learn</Tr>
                </h4>
                {course.track?.title ? (
                  <div className="mt-[13px] flex w-fit flex-col gap-[9px] max-[743px]:ms-[11px] min-[744px]:max-lg:mt-[28px] min-[744px]:max-lg:w-full min-[744px]:max-lg:flex-row min-[744px]:max-lg:flex-wrap">
                    <span
                      className="box-border inline-flex h-[29px] w-fit items-center justify-center overflow-hidden rounded-[8px] border-[0.3px] border-[var(--Black,#000)] bg-[var(--White,#FFF)] px-4 text-center text-[12px] font-bold uppercase leading-[19.6px] max-[743px]:en:flex max-[743px]:en:w-fit max-[743px]:en:rounded-[23px] max-[743px]:en:border-black/35 min-[744px]:max-lg:h-[45px] min-[744px]:max-lg:rounded-[8px] min-[744px]:max-lg:text-[18px] min-[744px]:max-lg:font-bold"
                      style={{
                        color: "var(--Black, #000)",
                        fontFamily: pangeaVar.style.fontFamily,
                        fontWeight: 700,
                        lineHeight: "19.6px",
                      }}
                    >
                      {course.track.titleAr ? (
                        <LocalizedText en={course.track.title} ar={course.track.titleAr} uppercase />
                      ) : (
                        <Tr>{course.track.title}</Tr>
                      )}
                    </span>
                  </div>
                ) : null}
                <p
                  className="mb-[20px] mt-auto text-[10px] max-[743px]:ms-[11px] min-[744px]:max-lg:text-[14px]"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "normal",
                    opacity: 0.6,
                  }}
                >
                  <><Tr>Last Updated</Tr> <span dir="ltr">{course.updatedAt.getMonth() + 1}/{course.updatedAt.getFullYear()}</span></>
                </p>
              </div>
              <div className="hidden lg:block">
              <h4
                className="m-0 lg:ar:text-right"
                style={{
                  color: "var(--Black, #000)",
                  fontFamily: pangeaVar.style.fontFamily,
                  fontSize: "24px",
                  fontStyle: "normal",
                  fontWeight: 500,
                  fontVariationSettings: '"wght" 500',
                  lineHeight: "normal",
                }}
              >
                <Tr>Skills you’ll learn</Tr>
              </h4>
              <div className="mt-3 flex flex-wrap gap-2">
                {course.track?.title ? (
                  <span
                    className="inline-flex h-[45px] items-center justify-center rounded-[25px] border-[0.3px] border-black/35 bg-[var(--White,#FFF)] px-[16px] text-center text-[18px] font-bold uppercase leading-[19.6px]"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily: pangeaVar.style.fontFamily,
                      fontStyle: "normal",
                      fontWeight: 700,
                      fontVariationSettings: '"wght" 700',
                      lineHeight: "19.6px",
                    }}
                  >
                    {course.track.titleAr ? (
                      <LocalizedText en={course.track.title} ar={course.track.titleAr} uppercase />
                    ) : (
                      <Tr>{course.track.title}</Tr>
                    )}
                  </span>
                ) : null}
              </div>
              <p
                className="mb-0 mt-[20px] lg:ar:text-right"
                style={{
                  color: "var(--Black, #000)",
                  fontFamily: pangeaVar.style.fontFamily,
                  fontSize: "18px",
                  fontStyle: "normal",
                  fontWeight: 400,
                  fontVariationSettings: '"wght" 400',
                  lineHeight: "normal",
                  opacity: 0.6,
                }}
              >
                <><Tr>Last Updated</Tr> <span dir="ltr">{course.updatedAt.getMonth() + 1}/{course.updatedAt.getFullYear()}</span></>
              </p>
              </div>
            </div>
            </div>
          </aside>
          </div>

          {!isComingSoon ? (
          <>
          <section data-reveal="" className="mt-[30px] max-lg:order-4 max-[743px]:mt-[35px] min-[744px]:max-lg:ms-[31px] min-[744px]:max-lg:mt-[45px] lg:ar:mt-[58px]">
            <div className="flex items-center gap-[16px]">
              <h3
                className="m-0 text-[16px] opacity-60 min-[744px]:max-lg:text-[18px] lg:text-[24px] lg:en:text-[18px] lg:ar:text-right lg:ar:text-[18px]"
                style={{
                  color: "var(--Black, #000)",
                  fontFamily: pangeaVar.style.fontFamily,
                  fontStyle: "normal",
                  fontWeight: 400,
                  fontVariationSettings: '"wght" 400',
                  lineHeight: "normal",
                }}
              >
                <Tr>About this class</Tr>
              </h3>
            </div>
            <p
              className="m-0 mt-[15px] w-[334px] max-w-full whitespace-pre-line text-[16px] min-[744px]:max-lg:mt-[12px] min-[744px]:max-lg:w-[622px] min-[744px]:max-lg:max-w-[95%] min-[744px]:max-lg:text-[18px] lg:mt-[19px] lg:text-[24px] lg:en:mt-[19px] lg:en:w-[363px] lg:en:text-[18px] lg:ar:mt-[12px] lg:ar:w-[363px] lg:ar:text-right lg:ar:text-[18px]"
              style={{
                color: "var(--Black, #000)",
                fontFamily: pangeaVar.style.fontFamily,
                fontStyle: "normal",
                fontWeight: 400,
                fontVariationSettings: '"wght" 400',
                lineHeight: "normal",
              }}
            >
              <span className="ar:hidden">{aboutText}</span>
              <span className="hidden ar:inline">
                {`ستظهر لك الدورة النهائية للرسم الرقمي كيفية إنشاء فن متقدم يمكن أن يتنافس كعمل احترافي. ستعزز هذه الدورة مهاراتك في عالم الرسم الرقمي - أو استرداد أموالك.

الدورة هي مسارك للحصول على مهارات الرسم والرسم الرقمي كما كنت تعرف دائماً أنه يجب أن تكون لديك! سواء لمشاريعك الخاصة أو للرسم للعملاء.

ستأخذك هذه الدورة من مستوى المعرفة القليل في الرسم الرقمي إلى إنشاء فن متقدم وفهم عميق لأساسيات الرسم.`}
              </span>
            </p>
          </section>

          <section data-reveal="" className="w-full max-lg:order-5 max-[743px]:mt-[15px] min-[744px]:max-lg:ms-[31px] min-[744px]:max-lg:mt-[36px]">
            <h3
              className="m-0 mt-[30px] text-[16px] max-[743px]:mt-0 min-[744px]:max-lg:mt-0 min-[744px]:max-lg:text-[18px] lg:text-[24px] lg:en:text-[18px] lg:ar:mt-[39px] lg:ar:text-right lg:ar:text-[18px]"
              style={{
                color: "var(--Black, #000)",
                fontFamily: pangeaVar.style.fontFamily,
                fontStyle: "normal",
                fontWeight: 400,
                fontVariationSettings: '"wght" 400',
                lineHeight: "normal",
                opacity: 0.6,
              }}
            >
              <Tr>Requirements</Tr>
            </h3>
            <ul
              className="m-0 mt-[13px] list-disc ps-[28px] text-[16px] min-[744px]:max-lg:mt-[10px] min-[744px]:max-lg:w-[294px] min-[744px]:max-lg:text-[18px] lg:text-[24px] lg:en:text-[18px] lg:ar:text-right lg:ar:text-[18px]"
              style={{
                color: "var(--Black, #000)",
                fontFamily: pangeaVar.style.fontFamily,
                fontStyle: "normal",
                fontWeight: 400,
                fontVariationSettings: '"wght" 400',
                lineHeight: "normal",
              }}
            >
              {requirementItems.map((item) => (
                <li key={item} className="ar:hidden">{item}</li>
              ))}
              <li className="hidden ar:list-item">لوحة رسم أو آيباد</li>
              <li className="hidden ar:list-item">برنامج رسم رقمي</li>
            </ul>
            <CourseSectionRule show="column" />
          </section>

          <section data-reveal="" className="mt-[30px] w-full max-lg:order-7 max-[743px]:mt-[35px] min-[744px]:max-lg:mt-[38px] min-[744px]:max-lg:ms-[31px]">
            <h3
              className="m-0 text-[16px] min-[744px]:max-lg:text-[18px] lg:text-[24px] lg:en:text-[18px] lg:ar:text-right lg:ar:text-[18px]"
              style={{
                color: "var(--Black, #000)",
                fontFamily: pangeaVar.style.fontFamily,
                fontStyle: "normal",
                fontWeight: 400,
                fontVariationSettings: '"wght" 400',
                lineHeight: "normal",
                opacity: 0.6,
              }}
            >
              <Tr>About your instructor</Tr>
            </h3>

            <div className="mt-[23px] flex items-start min-[744px]:max-lg:mt-[30px] lg:mt-[43px]">
              <div className="relative h-[135px] w-[135px] shrink-0 overflow-hidden rounded-full border-black bg-[#E9E9E9] max-[743px]:border min-[744px]:max-lg:h-[154px] min-[744px]:max-lg:w-[154px] min-[744px]:max-lg:border-[0.3px] lg:h-[174px] lg:w-[174px] lg:border">
                {instructorImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={instructorImage}
                    alt={instructorName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="155" height="155" viewBox="0 0 155 155" fill="none" className="h-full w-full" aria-hidden>
                    <path
                      d="M77.1499 154.15C119.676 154.15 154.15 119.676 154.15 77.1504C154.15 34.6245 119.676 0.150391 77.1499 0.150391C34.624 0.150391 0.149902 34.6245 0.149902 77.1504C0.149902 119.676 34.624 154.15 77.1499 154.15Z"
                      fill="#E9E9E9"
                      stroke="var(--Black, #000)"
                      strokeWidth="0.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>

              <div className="ms-[21px] min-w-0 min-[744px]:max-lg:ms-[24px] lg:ms-[24px]">
                <p
                  className="m-0 text-[16px] min-[744px]:max-lg:text-[18px] lg:text-[24px] lg:en:text-[18px] lg:ar:text-right lg:ar:text-[18px]"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontStyle: "normal",
                    fontWeight: 600,
                    fontVariationSettings: '"wght" 600',
                    lineHeight: "normal",
                  }}
                >
                  <LocalizedText en={instructorName} ar={course.instructorNameAr} uppercase />
                </p>
                <p
                  className="m-0 text-[14px] opacity-60 min-[744px]:max-lg:text-[18px] lg:text-[24px] lg:en:text-[18px] lg:ar:text-right lg:ar:text-[18px]"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontStyle: "normal",
                    fontWeight: 400,
                    fontVariationSettings: '"wght" 400',
                    lineHeight: "normal",
                  }}
                >
                  {course.track?.titleAr ? (
                    <LocalizedText en={instructorRole} ar={course.track?.titleAr} />
                  ) : (
                    <Tr>{instructorRole}</Tr>
                  )}
                </p>

                <div className="mt-[20px] flex items-center min-[744px]:max-lg:mt-[12px] lg:mt-[16px]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="19" height="18" viewBox="0 0 23 22" fill="none" className="h-[18px] w-[19px] shrink-0 min-[744px]:max-lg:h-[20px] min-[744px]:max-lg:w-[21px] lg:h-[20px] lg:w-[21px]" aria-hidden>
                    <path
                      className="lg:en:[stroke-width:1.5px]"
                      d="M11.5 1L14.7445 7.58254L22 8.64458L16.75 13.7655L17.989 21L11.5 17.5825L5.011 21L6.25 13.7655L1 8.64458L8.2555 7.58254L11.5 1Z"
                      stroke="var(--Black, #000)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    className="ms-[14px] text-[14px] min-[744px]:max-lg:ms-[18px] min-[744px]:max-lg:text-[16px] lg:ms-0 lg:text-[18px] lg:en:text-[16px] lg:ar:text-[16px] lg:ar:text-right"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily: pangeaVar.style.fontFamily,
                      fontStyle: "normal",
                      fontWeight: 400,
                      fontVariationSettings: '"wght" 400',
                      lineHeight: "normal",
                    }}
                  >
                    <span className="ar:hidden">4.8 <Tr>Instructor Rating</Tr></span>
                    <span className="hidden ar:inline">تقييم المعلم 4.8</span>
                  </span>
                </div>

                <div className="mt-[13px] flex items-center min-[744px]:max-lg:mt-[11px]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="19" height="18" viewBox="0 0 23 20" fill="none" className="h-[18px] w-[19px] shrink-0 min-[744px]:max-lg:h-[20px] min-[744px]:max-lg:w-[21px] lg:h-[18px] lg:w-[21px] lg:en:h-[20px]" aria-hidden>
                    <path
                      className="lg:en:[stroke-width:1.5px]"
                      d="M16.2727 19V17C16.2727 15.9391 15.8705 14.9217 15.1544 14.1716C14.4384 13.4214 13.4672 13 12.4545 13H4.81818C3.80554 13 2.83437 13.4214 2.11832 14.1716C1.40227 14.9217 1 15.9391 1 17V19M22 19V17C21.9994 16.1137 21.7178 15.2528 21.1995 14.5523C20.6812 13.8519 19.9555 13.3516 19.1364 13.13M15.3182 1.13C16.1395 1.3503 16.8674 1.8507 17.3873 2.55231C17.9071 3.25392 18.1893 4.11683 18.1893 5.005C18.1893 5.89317 17.9071 6.75608 17.3873 7.45769C16.8674 8.1593 16.1395 8.6597 15.3182 8.88M12.4545 5C12.4545 7.20914 10.7451 9 8.63636 9C6.52764 9 4.81818 7.20914 4.81818 5C4.81818 2.79086 6.52764 1 8.63636 1C10.7451 1 12.4545 2.79086 12.4545 5Z"
                      stroke="var(--Black, #000)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    className="ms-[14px] text-[14px] min-[744px]:max-lg:ms-[18px] min-[744px]:max-lg:text-[16px] lg:ms-0 lg:text-[18px] lg:en:text-[16px]"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily: pangeaVar.style.fontFamily,
                      fontStyle: "normal",
                      fontWeight: 400,
                      fontVariationSettings: '"wght" 400',
                      lineHeight: "normal",
                    }}
                  >
                    231 <Tr>Students</Tr>
                  </span>
                </div>

                <div className="mt-[13px] flex items-center min-[744px]:max-lg:mt-[11px]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="19" height="18" viewBox="0 0 23 22" fill="none" className="h-[18px] w-[19px] shrink-0 min-[744px]:max-lg:h-[20px] min-[744px]:max-lg:w-[21px] lg:h-[20px] lg:w-[21px]" aria-hidden>
                    <path
                      className="lg:en:[stroke-width:1.5px]"
                      d="M11.5 5.44444C11.5 4.2657 11.0575 3.13524 10.2698 2.30175C9.4822 1.46825 8.41391 1 7.3 1H1V17.6667H8.35C9.18543 17.6667 9.98665 18.0179 10.5774 18.643C11.1681 19.2681 11.5 20.1159 11.5 21M11.5 5.44444V21M11.5 5.44444C11.5 4.2657 11.9425 3.13524 12.7302 2.30175C13.5178 1.46825 14.5861 1 15.7 1H22V17.6667H14.65C13.8146 17.6667 13.0134 18.0179 12.4226 18.643C11.8319 19.2681 11.5 20.1159 11.5 21"
                      stroke="var(--Black, #000)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    className="ms-[14px] text-[14px] min-[744px]:max-lg:ms-[18px] min-[744px]:max-lg:text-[16px] lg:ms-0 lg:text-[18px] lg:en:text-[16px]"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily: pangeaVar.style.fontFamily,
                      fontStyle: "normal",
                      fontWeight: 400,
                      fontVariationSettings: '"wght" 400',
                      lineHeight: "normal",
                    }}
                  >
                    4 <Tr>courses</Tr>
                  </span>
                </div>
                <p
                  className="m-0 mt-[43px] hidden w-[620px] -ms-[178px] text-[18px] min-[744px]:max-lg:block"
                  style={{
                    color: "var(--Black, #000)",
                    fontFamily: pangeaVar.style.fontFamily,
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "normal",
                  }}
                >
                  <span className="ar:hidden">{aboutText}</span>
                  <span className="hidden ar:inline">
                    أنا محترف مبدع أعمل في صناعة الألعاب. أعمل كفنان مفاهيمي ورسام مستقل. لقد عملت في استوديو رسوم متحركة ولكنني حالياً أعمل من المنزل. كمدرس، أسعى لتقديم أفضل تجربة تعليمية ممكنة لطلابي من خلال إنشاء محتوى واضح والحفاظ على سلوك شخصي.
                  </span>
                </p>
              </div>
            </div>

            <p
              className="m-0 mt-[23px] w-[334px] max-w-full text-[16px] min-[744px]:max-lg:hidden lg:mt-[35px] lg:text-[24px] lg:en:w-[363px] lg:en:text-[18px] lg:ar:w-[363px] lg:ar:text-right lg:ar:text-[18px]"
              style={{
                color: "var(--Black, #000)",
                fontFamily: pangeaVar.style.fontFamily,
                fontStyle: "normal",
                fontWeight: 400,
                fontVariationSettings: '"wght" 400',
                lineHeight: "normal",
              }}
            >
              <span className="ar:hidden">
                <span className="hidden max-[743px]:inline">“</span>
                {aboutText}
                <span className="hidden max-[743px]:inline">”</span>
              </span>
              <span className="hidden ar:inline">
                أنا محترف مبدع أعمل في صناعة الألعاب. أعمل كفنان مفاهيمي ورسام مستقل. لقد عملت في استوديو رسوم متحركة ولكنني حالياً أعمل من المنزل. كمدرس، أسعى لتقديم أفضل تجربة تعليمية ممكنة لطلابي من خلال إنشاء محتوى واضح والحفاظ على سلوك شخصي.
              </span>
            </p>
            <CourseSectionRule show="phone" />
          </section>
          </>
          ) : null}
        </div>
      </div>

      <div className="mt-[35px] max-lg:order-8 max-lg:-ml-[30px] max-[743px]:ar:ml-0 max-[743px]:ar:-mr-[30px] max-[743px]:ar:[direction:ltr] min-[744px]:max-lg:ar:ml-0 min-[744px]:max-lg:ar:-mr-[30px] min-[744px]:max-lg:ar:[direction:ltr] max-lg:w-[calc(100%+30px)] min-[744px]:max-lg:mt-[50px] lg:hidden">
        <CourseSectionRule show="tablet" />
        <LandingEverythingInOneSection
          variant="mobile"
          hideChecks
          mobileHeading="What you’ll get"
          mobileRowLayout="course"
        />
      </div>

      {!isComingSoon ? (
        <div data-reveal="" className="max-lg:order-9 max-lg:-ml-[30px] max-[743px]:ar:ml-0 max-[743px]:ar:-mr-[30px] max-[743px]:ar:[direction:ltr] min-[744px]:max-lg:ar:ml-0 min-[744px]:max-lg:ar:-mr-[30px] min-[744px]:max-lg:ar:[direction:ltr] max-lg:flex max-lg:w-[calc(100%+30px)] max-lg:justify-center min-[744px]:max-lg:mt-[70px] lg:hidden">
          <StudentsRatingWorkSection variant="mobile" cards={studentStories ?? undefined} />
        </div>
      ) : null}

      {!isComingSoon ? (
        <div data-reveal="" className="mt-[66px] w-full max-w-full max-lg:hidden">
          <StudentsRatingWorkSection cards={studentStories ?? undefined} sectionClassName="py-0" />
        </div>
      ) : null}

      <div data-reveal="" className="max-lg:order-10 max-[743px]:-ml-[30px] max-[743px]:ar:ml-0 max-[743px]:ar:-mr-[30px] max-[743px]:ar:[direction:ltr] min-[744px]:max-lg:ar:[direction:ltr] max-[743px]:mb-[65px] max-[743px]:w-[calc(100%+30px)] min-[744px]:max-lg:mb-[82px]">
        <RelatedClassesSection fontFamily={pangeaVar.style.fontFamily} cards={relatedCards} />
      </div>
      </div>
      </div>
    </main>
  );
}
