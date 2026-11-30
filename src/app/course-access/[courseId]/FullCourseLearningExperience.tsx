"use client";
// @refresh reset

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AuthorizedHlsPlayer } from "@/components/video/AuthorizedHlsPlayer";
import { ProgressTracker } from "@/components/video/ProgressTracker";
import { CourseBreadcrumb } from "@/app/course/[courseId]/CourseBreadcrumb";
import { ActivityProgressMobileCard } from "@/components/home/ActivityProgressMobileCard";
import { completeLessonAndGetProgress } from "./actions";
import { useLocalizedText } from "@/components/i18n/LocalizedText";
import { useArabicLayout } from "@/components/providers/LocaleProvider";

function LocalName({ en, ar }: { en: string; ar?: string | null }) {
  return <>{useLocalizedText(en, ar)}</>;
}

export type FullAccessLesson = {
  id: string;
  title: string;
  titleAr?: string | null;
  type: string;
  moduleId: string;
  moduleTitle: string;
  moduleTitleAr?: string | null;
  hasVideo: boolean;
  posterUrl: string | null;
  articleBody: string | null;
  description: string | null;
};

export type FullAccessModule = {
  id: string;
  title: string;
  titleAr?: string | null;
  lessons: FullAccessLesson[];
};

type FullCourseLearningExperienceProps = {
  courseId: string;
  courseTitle: string;
  courseTitleAr?: string | null;
  coverImage: string | null;
  modules: FullAccessModule[];
  fontFamily: string;
  progressPercent: number;
  instructorName: string | null;
  instructorNameAr?: string | null;
  instructorProfession: string | null;
  completedLessonIds: string[];
};

const LESSON_ROW_WIDTH = 432;
const VIDEO_WIDTH = 675;
const VIDEO_HEIGHT = 410;
/** Space after any horizontal rule before the next lesson title/content. */
const SPACE_BELOW_HR_PX = 24;
/** Space after lesson content before the next horizontal rule. */
const SPACE_ABOVE_HR_PX = 48;

const ARABIC_LESSON_DESCRIPTION = `ستظهر لك الدورة التدريبية النهائية للرسم الرقمي كيفية إنشاء فن متقدم يمكن أن يُعتبر عملاً احترافيًا. ستعزز هذه الدورة مهاراتك في عالم الرسم الرقمي - أو استرداد أموالك.

الدورة هي مسارك للحصول على مهارات الرسم والرسم الرقمي كما كنت دائمًا تعرف أنه يجب أن تكون لديك! سواء لمشاريعك الخاصة أو للرسم للعملاء.`;

function PlayOverlayButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center transition-opacity hover:opacity-80"
      aria-label={label}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 122 122"
        fill="none"
        aria-hidden
        className="h-[63px] w-[63px] min-[744px]:max-lg:h-[82px] min-[744px]:max-lg:w-[82px] lg:h-[120px] lg:w-[120px]"
      >
        <circle
          cx="61"
          cy="61"
          r="60"
          fill="#89F496"
          stroke="var(--Black, #000)"
          strokeWidth="2"
        />
        <path d="M49 37L85 61L49 85V37Z" fill="var(--Black, #000)" />
      </svg>
    </button>
  );
}

function ClockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="17"
      height="17"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden
    >
      <path
        opacity="0.6"
        d="M9 3.9V9L12.4 10.7M17.5 9C17.5 13.6944 13.6944 17.5 9 17.5C4.30558 17.5 0.5 13.6944 0.5 9C0.5 4.30558 4.30558 0.5 9 0.5C13.6944 0.5 17.5 4.30558 17.5 9Z"
        stroke="var(--Black, #000)"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatDurationLabel(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.round(totalSeconds % 60);
  const minLabel = mins === 1 ? "minute" : "minutes";
  const secLabel = secs === 1 ? "second" : "seconds";
  return `${mins} ${minLabel}, ${secs} ${secLabel}`;
}

function isVideoLesson(lesson: FullAccessLesson): boolean {
  return lesson.type.toUpperCase() === "VIDEO";
}

function isIntroLesson(lesson: FullAccessLesson): boolean {
  return lesson.type.toUpperCase() === "INTRO";
}

function isArticleLesson(lesson: FullAccessLesson): boolean {
  const type = lesson.type.toUpperCase();
  return type === "ARTICLE" || type === "READING" || type === "RESOURCE";
}

function isDemoLessonId(lessonId: string): boolean {
  return lessonId.startsWith("demo-");
}

function isPlayableVideo(lesson: FullAccessLesson): boolean {
  return isVideoLesson(lesson) && lesson.hasVideo;
}

function findFirstPlayableVideo(modules: FullAccessModule[]): FullAccessLesson | null {
  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      if (isPlayableVideo(lesson)) return lesson;
    }
  }
  return null;
}

function findNextPlayableVideo(
  orderedLessons: FullAccessLesson[],
  currentLessonId: string
): FullAccessLesson | null {
  const index = orderedLessons.findIndex((lesson) => lesson.id === currentLessonId);
  if (index < 0) return null;
  for (let i = index + 1; i < orderedLessons.length; i += 1) {
    const lesson = orderedLessons[i];
    if (lesson && isPlayableVideo(lesson)) return lesson;
  }
  return null;
}

function LessonCompleteCheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden
    >
      <circle cx="14" cy="14" r="13.5" stroke="black" />
      <path
        d="M20.9998 9.7998L10.8936 19.5998L6.2998 15.1453"
        stroke="black"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Desktop content-column rule — always the full column width (775px). */
function CourseAccessSectionRule({
  className,
  afterVideo,
}: {
  className?: string;
  afterVideo?: boolean;
}) {
  return (
    <div
      className={[
        "flex w-full justify-center max-[743px]:-mx-[30px] max-[743px]:w-[calc(100%+60px)] min-[744px]:max-lg:-mx-[61px] min-[744px]:max-lg:w-[calc(100%+122px)] lg:justify-start lg:ar:translate-x-[33px]",
        afterVideo ? "fcl-lesson-rule-after-video" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className="box-border h-0 w-full max-w-full border-0 border-t border-black bg-black opacity-30 max-[743px]:w-[359px] max-[743px]:max-w-[359px] min-[744px]:max-lg:w-[676px] min-[744px]:max-lg:max-w-[676px] lg:w-full"
        aria-hidden
      />
    </div>
  );
}

function LessonDivider({ afterVideo }: { afterVideo?: boolean }) {
  return (
    <CourseAccessSectionRule
      className="fcl-lesson-rule"
      afterVideo={afterVideo}
    />
  );
}

function UnitCompleteCheckIcon({ filled }: { filled?: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 41 41"
      fill="none"
      aria-hidden
      className="fcl-unit-check block shrink-0"
    >
      <circle
        cx="20.5"
        cy="20.5"
        r="19.5"
        fill={filled ? "#FF8CFF" : "none"}
        stroke="#FF8CFF"
        strokeWidth="2"
      />
      <path
        d="M30.7496 14.3496L15.9512 28.6996L9.22461 22.1769"
        stroke={filled ? "#000" : "#FF8CFF"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NextUnitArrowIcon({ flip }: { flip?: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="23"
      height="23"
      viewBox="0 0 23 23"
      fill="none"
      aria-hidden
      style={{
        width: 22,
        height: 22,
        display: "block",
        flexShrink: 0,
      }}
    >
      {flip ? (
        <>
          <path
            d="M11.5 0.499999C5.42487 0.499999 0.500001 5.42487 0.500001 11.5C0.5 17.5751 5.42487 22.5 11.5 22.5C17.5751 22.5 22.5 17.5751 22.5 11.5C22.5 5.42487 17.5751 0.5 11.5 0.499999Z"
            fill="var(--White, #FFF)"
          />
          <path d="M11.5 7.1L7.1 11.5L11.5 15.9" fill="var(--White, #FFF)" />
          <path
            d="M11.5 15.9L7.1 11.5L11.5 7.1M7.1 11.5L15.9 11.5M0.5 11.5C0.500001 5.42487 5.42487 0.499998 11.5 0.499999C17.5751 0.499999 22.5 5.42487 22.5 11.5C22.5 17.5751 17.5751 22.5 11.5 22.5C5.42487 22.5 0.5 17.5751 0.5 11.5Z"
            stroke="var(--Purple, #C44FC9)"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M11.5 22.5C17.5751 22.5 22.5 17.5751 22.5 11.5C22.5 5.42487 17.5751 0.5 11.5 0.5C5.42487 0.5 0.5 5.42487 0.5 11.5C0.5 17.5751 5.42487 22.5 11.5 22.5Z"
            fill="var(--White, #FFF)"
          />
          <path d="M11.5 15.9L15.9 11.5L11.5 7.1" fill="var(--White, #FFF)" />
          <path
            d="M11.5 7.1L15.9 11.5L11.5 15.9M15.9 11.5L7.1 11.5M22.5 11.5C22.5 17.5751 17.5751 22.5 11.5 22.5C5.42487 22.5 0.5 17.5751 0.5 11.5C0.5 5.42487 5.42487 0.5 11.5 0.5C17.5751 0.5 22.5 5.42487 22.5 11.5Z"
            stroke="var(--Purple, #EA83F0)"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}

function SectionHeader({
  courseTitle,
  courseTitleAr,
  instructorName,
  instructorNameAr,
  instructorProfession,
  fontFamily,
}: {
  courseTitle: string;
  courseTitleAr?: string | null;
  instructorName: string | null;
  instructorNameAr?: string | null;
  instructorProfession: string | null;
  fontFamily: string;
}) {
  const arabic = useArabicLayout();
  const displayTitle = useLocalizedText(courseTitle, courseTitleAr);
  const displayInstructor = useLocalizedText(instructorName?.trim() || "Instructor", instructorNameAr);
  const profession = instructorProfession?.trim() || null;
  const byline = arabic
    ? profession
      ? `دورة تدريبية بواسطة ${displayInstructor}، ${profession}`
      : `دورة تدريبية بواسطة ${displayInstructor}`
    : `A course by ${[displayInstructor, profession].filter(Boolean).join(" , ")}`;

  return (
    <header className="w-full max-[743px]:px-[30px] lg:ar:text-right">
      <h1
        className="m-0 w-[334px] max-w-full text-[18px] font-medium min-[744px]:max-lg:w-auto min-[744px]:max-lg:text-[24px] lg:w-[755px] lg:max-w-full lg:text-[32px] lg:ar:w-full lg:ar:text-right"
        style={{
          color: "var(--Black, #000)",
          textAlign: arabic ? "right" : undefined,
          fontFamily,
          fontStyle: "normal",
          fontWeight: 500,
          lineHeight: "normal",
        }}
      >
        {displayTitle}
      </h1>
      <p
        className="m-0 mt-[3px] w-full text-[14px] min-[744px]:max-lg:text-[18px] lg:mt-[7px] lg:text-[18px] lg:ar:text-right"
        style={{
          color: "var(--Black, #000)",
          textAlign: arabic ? "right" : undefined,
          fontFamily,
          fontStyle: "normal",
          fontWeight: 400,
          lineHeight: "127%",
          opacity: 0.6,
        }}
      >
        {byline}
      </p>
      <CourseAccessSectionRule className="fcl-title-rule mt-[28px] lg:mt-[22px]" />
    </header>
  );
}

function HeartIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="26"
      height="24"
      viewBox="0 0 28 26"
      fill="none"
      aria-hidden
    >
      <path
        d="M24.9952 3.12177C24.3599 2.44911 23.6056 1.9155 22.7754 1.55144C21.9451 1.18738 21.0553 1 20.1566 1C19.258 1 18.3681 1.18738 17.5379 1.55144C16.7077 1.9155 15.9534 2.44911 15.3181 3.12177L13.9997 4.51714L12.6812 3.12177C11.398 1.76368 9.65749 1.0007 7.84269 1.0007C6.0279 1.0007 4.28743 1.76368 3.00418 3.12177C1.72092 4.47987 1 6.32185 1 8.24249C1 10.1631 1.72092 12.0051 3.00418 13.3632L13.9997 25L24.9952 13.3632C25.6308 12.6909 26.1349 11.8926 26.4789 11.0139C26.8229 10.1353 27 9.19356 27 8.24249C27 7.29142 26.8229 6.34967 26.4789 5.47104C26.1349 4.59241 25.6308 3.79412 24.9952 3.12177Z"
        fill="#FFF"
        stroke="var(--Black, #000)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="27"
      height="27"
      viewBox="0 0 29 29"
      fill="none"
      aria-hidden
      className="course-article-download-icon"
    >
      <path
        d="M28 19V25C28 25.7956 27.6839 26.5587 27.1213 27.1213C26.5587 27.6839 25.7956 28 25 28H4C3.20435 28 2.44129 27.6839 1.87868 27.1213C1.31607 26.5587 1 25.7956 1 25V19M22 11.5L14.5 19L7 11.5M14.5 19V1"
        stroke="var(--Black, #000)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TextContentLessonBlock({
  lesson,
  fontFamily,
  isLast,
  variant,
}: {
  lesson: FullAccessLesson;
  fontFamily: string;
  isLast: boolean;
  variant: "intro" | "article";
}) {
  const arabic = useArabicLayout();
  const [expanded, setExpanded] = useState(false);
  const body = arabic
    ? ARABIC_LESSON_DESCRIPTION
    : lesson.articleBody?.trim() || "Content for this lesson is coming soon.";

  const textStyle: CSSProperties = {
    color: "var(--Black, #000)",
    textAlign: arabic ? "right" : undefined,
    fontFamily,
    fontStyle: "normal",
    fontWeight: 400,
    lineHeight: "normal",
    whiteSpace: "pre-wrap",
  };

  return (
    <article id={`lesson-${lesson.id}`}>
      {variant === "article" ? (
        <div className="hidden max-[743px]:block" style={{ height: 35 }} aria-hidden />
      ) : null}
      <h2
        className={`m-0 w-full text-[18px] min-[744px]:max-lg:text-[24px] lg:text-[24px] lg:ar:text-right ${
          variant === "article" ? "fcl-text-title-article" : "fcl-text-title-intro"
        }`}
        style={{
          color: "var(--Black, #000)",
          textAlign: arabic ? "right" : undefined,
          fontFamily,
          fontStyle: "normal",
          fontWeight: 400,
          lineHeight: "normal",
        }}
      >
        <LocalName en={lesson.title} ar={lesson.titleAr} />
      </h2>

      <div className="w-full lg:mt-[22px] lg:ar:text-right">
        {variant === "article" && !expanded ? (
          <p
            className="m-0 w-full max-w-[334px] text-[16px] min-[744px]:max-lg:max-w-none min-[744px]:max-lg:w-full min-[744px]:max-lg:text-[18px] lg:w-[673px] lg:max-w-full lg:text-[18px] lg:ar:w-[673px] lg:ar:text-right"
            style={textStyle}
          >
            {body}
          </p>
        ) : (
          <p
            className="m-0 w-full max-w-[334px] text-[16px] min-[744px]:max-lg:max-w-none min-[744px]:max-lg:w-full min-[744px]:max-lg:text-[18px] lg:w-[673px] lg:max-w-full lg:text-[18px] lg:ar:w-[673px] lg:ar:text-right"
            style={textStyle}
          >
            {body}
          </p>
        )}
      </div>

      {variant === "article" ? (
        <>
          <div className="hidden max-[743px]:block" style={{ height: 38 }} aria-hidden />
          <div className="hidden lg:block" style={{ height: 39 }} aria-hidden />
          <div
            className={`flex w-full items-center min-[744px]:max-lg:mt-[42px] ${
              arabic ? "flex-row-reverse justify-start" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="box-border inline-flex items-center justify-center"
              style={{
                display: "flex",
                width: "112px",
                height: "42px",
                padding: "0 16px",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: "25px",
                border: "0.3px solid var(--Black, #000)",
                background: "var(--Purple, #FF8CFF)",
              }}
              aria-expanded={expanded}
            >
              <span
                style={{
                  color: "var(--Black, #000)",
                  textAlign: "center",
                  fontFamily,
                  fontSize: "24px",
                  fontStyle: "normal",
                  fontWeight: 400,
                  lineHeight: "19.6px",
                }}
              >
                {expanded ? "LESS" : "VIEW"}
              </span>
            </button>
            <span
              className="inline-flex items-center"
              style={arabic ? { marginInlineEnd: 18 } : { marginInlineStart: 18 }}
            >
              <HeartIcon />
            </span>
            <span
              className="inline-flex items-center"
              style={arabic ? { marginInlineEnd: 12 } : { marginInlineStart: 12 }}
            >
              <DownloadIcon />
            </span>
          </div>
        </>
      ) : null}

      {!isLast ? (
        <>
          <div className="hidden lg:block" style={{ height: SPACE_ABOVE_HR_PX }} aria-hidden />
          <LessonDivider />
          <div className="hidden lg:block" style={{ height: SPACE_BELOW_HR_PX }} aria-hidden />
        </>
      ) : null}
    </article>
  );
}

function VideoLessonBlock({
  lesson,
  coverImage,
  fontFamily,
  isLast,
  playingLessonId,
  onPlay,
  onVideoProgress,
  onEnded,
  durationSeconds,
  onDuration,
}: {
  lesson: FullAccessLesson;
  coverImage: string | null;
  fontFamily: string;
  isLast: boolean;
  playingLessonId: string | null;
  onPlay: (lessonId: string) => void;
  onVideoProgress: (lessonId: string, currentTime: number, duration: number) => void;
  onEnded: (lessonId: string) => void;
  durationSeconds: number | null;
  onDuration: (lessonId: string, duration: number) => void;
}) {
  const arabic = useArabicLayout();
  const isPlaying = playingLessonId === lesson.id;
  const posterSrc = lesson.posterUrl || coverImage || null;
  const hasStream = lesson.hasVideo;
  const descriptionText = arabic
    ? ARABIC_LESSON_DESCRIPTION
    : lesson.description?.trim() || null;

  return (
    <article id={`lesson-${lesson.id}`} className="fcl-video-block">
      <div
        className={`mb-[18px] flex w-full max-w-full items-center justify-between gap-[16px] min-[744px]:max-lg:mb-[28px] lg:mb-[20px] lg:w-[675px] lg:ar:w-full ${
          arabic ? "flex-row-reverse" : ""
        }`}
      >
        <h2
          className="m-0 min-w-0 truncate text-[18px] min-[744px]:max-lg:text-[24px] lg:text-[24px] lg:ar:text-right"
          style={{
            color: "var(--Black, #000)",
            textAlign: arabic ? "right" : undefined,
            fontFamily,
            fontStyle: "normal",
            fontWeight: 400,
            lineHeight: "normal",
          }}
        >
          <LocalName en={lesson.title} ar={lesson.titleAr} />
        </h2>
        {durationSeconds != null && durationSeconds > 0 ? (
          <div className={`inline-flex shrink-0 items-center ${arabic ? "flex-row-reverse" : ""}`}>
            <ClockIcon />
            <span
              className="ms-[6px] text-[14px] min-[744px]:max-lg:text-[16px] min-[744px]:max-lg:opacity-60 lg:text-[16px] lg:opacity-60"
              style={{
                color: "var(--Black, #000)",
                fontFamily,
                fontStyle: "normal",
                fontWeight: 400,
                lineHeight: "normal",
              }}
            >
              {formatDurationLabel(durationSeconds)}
            </span>
          </div>
        ) : null}
      </div>

      <div className="max-[743px]:-mx-[30px] max-[743px]:flex max-[743px]:w-[calc(100%+60px)] max-[743px]:justify-center min-[744px]:max-lg:w-full">
      <div
        className="relative h-[202px] w-[334px] overflow-hidden rounded-[30px] border-[0.2px] border-[var(--Black,#000)] bg-[var(--Grey,#E9E9E9)] min-[744px]:max-lg:h-[420px] min-[744px]:max-lg:w-full min-[744px]:max-lg:max-w-[622px] min-[744px]:max-lg:rounded-[50px] min-[744px]:max-lg:border-[0.3px] lg:h-[410px] lg:w-[675px] lg:rounded-[50px] lg:border-[0.3px]"
      >
        {isPlaying && hasStream ? (
          <div className="h-full w-full">
            <ProgressTracker
              lessonId={lesson.id}
              onProgress={(currentTime, duration) => {
                if (Number.isFinite(duration) && duration > 0) {
                  onDuration(lesson.id, duration);
                }
                onVideoProgress(lesson.id, currentTime, duration);
              }}
            >
              <AuthorizedHlsPlayer
                key={lesson.id}
                lessonId={lesson.id}
                poster={lesson.posterUrl ?? undefined}
                autoPlay
                fill
                showQualitySelector
                className="h-full w-full rounded-none bg-black"
                onEnded={() => onEnded(lesson.id)}
              />
            </ProgressTracker>
          </div>
        ) : !hasStream ? (
          <div className="flex h-full w-full items-center justify-center px-10 text-center">
            <p className="m-0 text-[20px] text-black/60" style={{ fontFamily }}>
              Video is not available for this lesson yet.
            </p>
          </div>
        ) : (
          <>
            {posterSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={posterSrc}
                alt=""
                className="h-full w-full object-cover"
                style={{ objectPosition: "center 38%" }}
              />
            ) : null}
            <div className="absolute inset-0 flex items-center justify-center">
              <PlayOverlayButton
                onClick={() => onPlay(lesson.id)}
                label={`Play ${lesson.title}`}
              />
            </div>
          </>
        )}
      </div>
      </div>

      {descriptionText ? (
        <p
          className="m-0 mt-[20px] w-full max-w-[334px] text-[16px] min-[744px]:max-lg:mt-[42px] min-[744px]:max-lg:max-w-none min-[744px]:max-lg:w-full min-[744px]:max-lg:text-[18px] lg:mt-[46px] lg:w-[673px] lg:max-w-full lg:text-[18px] lg:ar:w-[673px] lg:ar:text-right"
          style={{
            color: "var(--Black, #000)",
            textAlign: arabic ? "right" : undefined,
            fontFamily,
            fontStyle: "normal",
            fontWeight: 400,
            lineHeight: "normal",
            whiteSpace: "pre-wrap",
          }}
        >
          {descriptionText}
        </p>
      ) : null}

      {!isLast ? (
        <>
          <div className="hidden lg:block" style={{ height: SPACE_ABOVE_HR_PX }} aria-hidden />
          <LessonDivider afterVideo />
          <div className="hidden lg:block" style={{ height: SPACE_BELOW_HR_PX }} aria-hidden />
        </>
      ) : null}
    </article>
  );
}

export function FullCourseLearningExperience({
  courseId,
  courseTitle,
  courseTitleAr,
  coverImage,
  modules,
  fontFamily,
  progressPercent: initialProgressPercent,
  instructorName,
  instructorNameAr,
  instructorProfession,
  completedLessonIds: initialCompletedLessonIds,
}: FullCourseLearningExperienceProps) {
  const arabic = useArabicLayout();
  const firstModule = modules[0] ?? null;
  const firstPlayableVideo = useMemo(() => findFirstPlayableVideo(modules), [modules]);
  const orderedLessons = useMemo(
    () => modules.flatMap((module) => module.lessons),
    [modules]
  );

  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(
    firstPlayableVideo?.moduleId ?? firstModule?.id ?? null
  );
  const [playingLessonId, setPlayingLessonId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    firstPlayableVideo?.id ?? firstModule?.lessons[0]?.id ?? null
  );
  const [progressPercent, setProgressPercent] = useState(initialProgressPercent);
  const [completedIds, setCompletedIds] = useState(
    () => new Set(initialCompletedLessonIds)
  );
  const [unitSaving, setUnitSaving] = useState(false);
  const [durationByLessonId, setDurationByLessonId] = useState<Record<string, number>>(
    {}
  );
  const refreshInFlight = useRef(false);

  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const openModuleId = firstPlayableVideo?.moduleId ?? firstModule?.id ?? null;
    modules.forEach((module) => {
      initial[module.id] = module.id === openModuleId;
    });
    return initial;
  });

  const selectedModule =
    modules.find((module) => module.id === selectedModuleId) ?? firstModule;
  const selectedModuleIndex = selectedModule
    ? modules.findIndex((module) => module.id === selectedModule.id)
    : -1;
  const nextModule =
    selectedModuleIndex >= 0 ? modules[selectedModuleIndex + 1] ?? null : null;
  const currentUnitLessonIds = useMemo(
    () => selectedModule?.lessons.map((lesson) => lesson.id) ?? [],
    [selectedModule]
  );
  const persistableUnitLessonIds = currentUnitLessonIds.filter(
    (id) => !isDemoLessonId(id)
  );
  const isCurrentUnitComplete =
    persistableUnitLessonIds.length > 0 &&
    persistableUnitLessonIds.every((id) => completedIds.has(id));

  const displayPercent = Math.round(Math.min(100, Math.max(0, progressPercent)));
  const encouragement = arabic
    ? displayPercent >= 100
      ? "أحسنت — أكملت الدورة!"
      : displayPercent >= 70
        ? "أوشكت على الانتهاء — واصل!"
        : "استمر - أنت على المسار الصحيح!"
    : displayPercent >= 100
      ? "Course complete — nice work!"
      : displayPercent >= 70
        ? "Almost there — keep it up!"
        : "Keep going - You're on track!";

  const refreshCourseProgress = useCallback(async () => {
    if (refreshInFlight.current) return;
    refreshInFlight.current = true;
    try {
      const res = await fetch(
        `/api/learning/progress/course/${encodeURIComponent(courseId)}`,
        { credentials: "include" }
      );
      if (!res.ok) return;
      const data = (await res.json()) as { progressPercent?: number };
      if (typeof data.progressPercent === "number") {
        setProgressPercent(data.progressPercent);
      }
    } catch {
      // keep last known value
    } finally {
      refreshInFlight.current = false;
    }
  }, [courseId]);

  const markArticleComplete = useCallback(
    async (lessonId: string) => {
      let skipped = false;
      setCompletedIds((prev) => {
        if (prev.has(lessonId)) {
          skipped = true;
          return prev;
        }
        const next = new Set(prev);
        next.add(lessonId);
        return next;
      });
      if (skipped) return;

      const result = await completeLessonAndGetProgress(lessonId, courseId);
      if (!result) {
        setCompletedIds((prev) => {
          const next = new Set(prev);
          next.delete(lessonId);
          return next;
        });
        return;
      }
      setProgressPercent(result.progressPercent);
    },
    [courseId]
  );

  useEffect(() => {
    if (!selectedModule) return;
    selectedModule.lessons.forEach((lesson) => {
      if (!isArticleLesson(lesson) && !isIntroLesson(lesson)) return;
      if (lesson.id.startsWith("demo-")) return;
      void markArticleComplete(lesson.id);
    });
  }, [selectedModule, markArticleComplete]);

  const handleDuration = useCallback((lessonId: string, duration: number) => {
    if (!Number.isFinite(duration) || duration <= 0) return;
    setDurationByLessonId((prev) =>
      prev[lessonId] === duration ? prev : { ...prev, [lessonId]: duration }
    );
  }, []);

  // Durations are filled from the player after play starts (signed URLs are not prefetched).

  const handleVideoProgress = useCallback(
    (lessonId: string, currentTime: number, duration: number) => {
      if (!Number.isFinite(duration) || duration <= 0) return;
      handleDuration(lessonId, duration);
      const nearEnd =
        currentTime >= duration * 0.9 || currentTime >= Math.max(0, duration - 30);
      if (!nearEnd) return;

      let skipped = false;
      setCompletedIds((prev) => {
        if (prev.has(lessonId)) {
          skipped = true;
          return prev;
        }
        const next = new Set(prev);
        next.add(lessonId);
        return next;
      });
      if (skipped) return;

      void fetch(`/api/learning/progress/lesson/${encodeURIComponent(lessonId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          positionSeconds: Math.round(currentTime),
          durationSeconds: Math.round(duration),
          watchedSecondsTotal: Math.round(currentTime),
        }),
      }).then((res) => {
        if (res.ok) void refreshCourseProgress();
        else {
          setCompletedIds((prev) => {
            const next = new Set(prev);
            next.delete(lessonId);
            return next;
          });
        }
      });
    },
    [handleDuration, refreshCourseProgress]
  );

  // Animate the lesson list only when the learner switches sections, never on
  // first paint (it holds the page's largest content).
  const [moduleSwitched, setModuleSwitched] = useState(false);

  const selectModule = useCallback((moduleId: string) => {
    setModuleSwitched(true);
    setSelectedModuleId(moduleId);
    setOpenMap((prev) => ({ ...prev, [moduleId]: true }));
  }, []);

  const toggleModule = useCallback((moduleId: string) => {
    setOpenMap((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  }, []);

  const selectLesson = useCallback(
    (lesson: FullAccessLesson) => {
      selectModule(lesson.moduleId);
      setActiveLessonId(lesson.id);
      if (isPlayableVideo(lesson)) {
        setPlayingLessonId(lesson.id);
      } else {
        setPlayingLessonId(null);
      }
      requestAnimationFrame(() => {
        document
          .getElementById(`lesson-${lesson.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    },
    [selectModule]
  );

  const handleVideoEnded = useCallback(
    (lessonId: string) => {
      const nextVideo = findNextPlayableVideo(orderedLessons, lessonId);
      if (nextVideo) {
        selectLesson(nextVideo);
      }
    },
    [orderedLessons, selectLesson]
  );

  const markCurrentUnitComplete = useCallback(async () => {
    if (!selectedModule || unitSaving || isCurrentUnitComplete) return;
    const previousIds = new Set(completedIds);
    const previousPercent = progressPercent;
    setUnitSaving(true);
    setCompletedIds((prev) => {
      const next = new Set(prev);
      for (const id of currentUnitLessonIds) next.add(id);
      return next;
    });
    try {
      let latestPercent = progressPercent;
      for (const lessonId of persistableUnitLessonIds) {
        const result = await completeLessonAndGetProgress(lessonId, courseId);
        if (result) latestPercent = result.progressPercent;
      }
      setProgressPercent(latestPercent);
      await refreshCourseProgress();
    } catch {
      setCompletedIds(previousIds);
      setProgressPercent(previousPercent);
    } finally {
      setUnitSaving(false);
    }
  }, [
    selectedModule,
    unitSaving,
    isCurrentUnitComplete,
    completedIds,
    currentUnitLessonIds,
    persistableUnitLessonIds,
    progressPercent,
    courseId,
    refreshCourseProgress,
  ]);

  const goToNextUnit = useCallback(() => {
    if (!nextModule) return;
    selectModule(nextModule.id);
    setOpenMap((prev) => ({ ...prev, [nextModule.id]: true }));
    const firstLesson = nextModule.lessons[0];
    if (firstLesson) selectLesson(firstLesson);
  }, [nextModule, selectModule, selectLesson]);

  return (
    <div className="fcl-page mx-auto w-full max-w-[1600px] max-[743px]:max-w-[393px] min-[744px]:max-lg:max-w-[744px] max-lg:overflow-x-clip max-lg:pt-[12px] lg:pl-[120px] lg:pr-[117px] lg:ar:pl-[117px] lg:ar:pr-[120px] lg:pt-[28px] lg:ar:[direction:rtl]">
      {/* Break out of page side padding so path is inset and the HR is full-bleed */}
      <div className="lg:-ml-[120px] lg:-mr-[117px] lg:ar:-ml-[117px] lg:ar:-mr-[120px] lg:w-[calc(100%+237px)]">
        <CourseBreadcrumb courseTitle={courseTitle} courseTitleAr={courseTitleAr} fontFamily={fontFamily} />
      </div>

      <div className="mt-[27px] flex justify-center min-[744px]:hidden">
        <ActivityProgressMobileCard
          progressPercent={progressPercent}
          showTrackTicks
          encouragement={encouragement}
        />
      </div>

      <div className="mt-[60px] hidden justify-center min-[744px]:flex lg:hidden">
        <ActivityProgressMobileCard
          progressPercent={progressPercent}
          showTrackTicks
          variant="tabletWide"
          encouragement={encouragement}
        />
      </div>

      <section className="mt-[41px] max-lg:hidden" aria-label="Course progress">
        <div
          className="flex items-baseline justify-between gap-[24px]"
          style={{ width: "1201px", maxWidth: "100%" }}
        >
          <p
            className={`m-0 flex items-baseline gap-[8px] ${arabic ? "flex-row-reverse" : ""}`}
            style={arabic ? { textAlign: "right" } : undefined}
          >
            <span
              style={{
                color: "var(--Black, #000)",
                fontFamily,
                fontSize: "40px",
                fontStyle: "italic",
                fontWeight: 500,
                lineHeight: "normal",
              }}
            >
              {displayPercent}%
            </span>
            <span
              style={{
                color: "var(--Black, #000)",
                textAlign: arabic ? "right" : undefined,
                fontFamily,
                fontSize: arabic ? "40px" : "32px",
                fontStyle: "normal",
                fontWeight: arabic ? 500 : 400,
                lineHeight: "normal",
              }}
            >
              {arabic ? "تقدم" : "PROGRESS"}
            </span>
          </p>
          <p
            className="m-0 shrink-0 text-end"
            style={
              arabic
                ? {
                    color: "var(--Black, #000)",
                    textAlign: "right",
                    fontFamily,
                    fontSize: "18px",
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "127%",
                    opacity: 0.6,
                  }
                : {
                    color: "rgba(0,0,0,0.45)",
                    fontFamily,
                    fontSize: "16px",
                    fontWeight: 400,
                    lineHeight: "normal",
                  }
            }
          >
            {encouragement}
          </p>
        </div>

        <div
          className="relative mt-[18px] max-w-full"
          style={{ width: "1201px", height: "38.706px" }}
        >
          {/* Track — full bar */}
          <div
            className="absolute inset-0 box-border"
            style={{
              borderRadius: "24px",
              border: "0.3px solid rgba(0, 0, 0, 0.3)",
              background: "#fff",
            }}
            aria-hidden
          />
          {/* Fill — flush with start edge (left in LTR, right in Arabic) */}
          <div
            className="absolute box-border flex items-center justify-center px-4"
            style={{
              top: 0,
              bottom: 0,
              ...(arabic
                ? { right: 0, left: "auto" }
                : { left: 0, right: "auto" }),
              width: "535px",
              maxWidth: "100%",
              borderRadius: "24px",
              border: "0.3px solid rgba(0, 0, 0, 0.3)",
              background:
                "var(--gradient, linear-gradient(90deg, var(--Blue, #66E0F2) 0%, var(--Bright-Green, #89F496) 100%))",
            }}
            aria-hidden
          />
          {Array.from({ length: 9 }, (_, index) => (
            <div
              key={index}
              className="pointer-events-none absolute top-1/2 z-10 -translate-y-1/2 opacity-30"
              style={{
                ...(arabic
                  ? { right: `${101 + index * 125}px`, left: "auto" }
                  : { left: `${101 + index * 125}px`, right: "auto" }),
                width: "0.3px",
                height: "13.076px",
                background: "#000",
              }}
              aria-hidden
            />
          ))}
        </div>
      </section>

      <div className="mt-[48px] flex flex-col max-[743px]:gap-[66px] min-[744px]:max-lg:mt-[50px] min-[744px]:max-lg:gap-[60px] lg:flex-row lg:items-start lg:gap-[94px] lg:ar:w-[1201px] lg:ar:max-w-full lg:ar:justify-between lg:ar:gap-0">
        <div className="min-w-0 max-lg:order-2 max-lg:flex-none min-[744px]:max-lg:w-full min-[744px]:max-lg:px-[61px] lg:order-1 lg:w-[775px] lg:max-w-[775px] lg:flex-none" aria-label="Section content">
          {selectedModule ? (
            <div
              key={moduleSwitched ? selectedModule.id : undefined}
              className={`flex w-full flex-col lg:ar:items-stretch lg:ar:text-right${moduleSwitched ? " motion-enter" : ""}`}
            >
              <SectionHeader
                courseTitle={courseTitle}
                courseTitleAr={courseTitleAr}
                instructorName={instructorName}
                instructorNameAr={instructorNameAr}
                instructorProfession={instructorProfession}
                fontFamily={fontFamily}
              />
              <div className="w-full max-[743px]:px-[30px] lg:pt-[24px] lg:ar:text-right">
              {selectedModule.lessons.map((lesson, index) => {
                const isLast = index === selectedModule.lessons.length - 1;

                if (isVideoLesson(lesson)) {
                  return (
                    <VideoLessonBlock
                      key={lesson.id}
                      lesson={lesson}
                      coverImage={coverImage}
                      fontFamily={fontFamily}
                      isLast={isLast}
                      playingLessonId={playingLessonId}
                      onPlay={(lessonId) => {
                        setActiveLessonId(lessonId);
                        setPlayingLessonId(lessonId);
                      }}
                      onVideoProgress={handleVideoProgress}
                      onEnded={handleVideoEnded}
                      durationSeconds={durationByLessonId[lesson.id] ?? null}
                      onDuration={handleDuration}
                    />
                  );
                }

                if (isIntroLesson(lesson) || isArticleLesson(lesson)) {
                  return (
                    <TextContentLessonBlock
                      key={lesson.id}
                      lesson={lesson}
                      fontFamily={fontFamily}
                      isLast={isLast}
                      variant={isIntroLesson(lesson) ? "intro" : "article"}
                    />
                  );
                }

                return (
                  <TextContentLessonBlock
                    key={lesson.id}
                    lesson={lesson}
                    fontFamily={fontFamily}
                    isLast={isLast}
                    variant="article"
                  />
                );
              })}
              </div>
            </div>
          ) : (
            <p className="m-0 text-[18px] text-black/60" style={{ fontFamily }}>
              Select a section to view its lessons.
            </p>
          )}
        </div>

        <aside
          className="flex w-full shrink-0 flex-col gap-[16px] max-lg:order-1 max-lg:items-center min-[744px]:max-lg:mx-auto min-[744px]:max-lg:w-[622px] min-[744px]:max-lg:gap-[17px] lg:order-2 lg:sticky lg:top-[28px] lg:w-[432px]"
          aria-label="Course sections"
        >
          {modules.map((module) => {
            const isOpen = !!openMap[module.id];
            const isSelected = selectedModuleId === module.id;
            return (
              <div
                key={module.id}
                className={`w-[315px] overflow-hidden rounded-[30px] border border-solid min-[744px]:max-lg:w-[622px] lg:w-[432px] ${
                  isOpen || isSelected ? "bg-[#89F496]" : "bg-white"
                } ${
                  isOpen
                    ? "h-auto"
                    : "h-[60px] min-[744px]:max-lg:h-[74px] lg:h-[60px]"
                }`}
                style={{
                  borderColor: "rgba(0, 0, 0, 0.45)",
                  backgroundClip: "padding-box",
                  transition: "height 320ms ease-in-out, background-color 300ms ease-in-out",
                }}
              >
                <div
                  dir={arabic ? "rtl" : undefined}
                  className={`flex h-[60px] w-full items-center px-[20px] min-[744px]:max-lg:h-[74px] min-[744px]:max-lg:ps-[31px] ${
                    isOpen || isSelected ? "bg-[#89F496]" : "bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleModule(module.id);
                    }}
                    className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-transparent transition-colors hover:bg-black/[0.06] active:bg-black/[0.12] min-[744px]:max-lg:h-auto min-[744px]:max-lg:w-auto min-[744px]:max-lg:rounded-none"
                    aria-expanded={isOpen}
                    aria-label={
                      isOpen ? `Collapse ${module.title}` : `Expand ${module.title}`
                    }
                  >
                    <svg
                      className="h-[8px] w-[14px] transition-transform duration-300 ease-in-out min-[744px]:max-lg:h-[9px] min-[744px]:max-lg:w-[19px]"
                      style={{
                        transform: isOpen ? "rotate(0deg)" : "rotate(180deg)",
                      }}
                      xmlns="http://www.w3.org/2000/svg"
                      width="19"
                      height="9"
                      viewBox="0 0 21 11"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="M20 10L10.5 1L1 10"
                        stroke="var(--Black, #000)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      selectModule(module.id);
                      setOpenMap((prev) => ({ ...prev, [module.id]: true }));
                    }}
                    className="ms-[12px] inline-flex min-w-0 flex-1 items-center bg-transparent p-0 text-start transition-opacity hover:opacity-80 min-[744px]:max-lg:ms-[20px]"
                  >
                    <span
                      className={`w-full truncate text-[18px] font-medium min-[744px]:max-lg:text-[24px] ${
                        arabic ? "text-right" : ""
                      }`}
                      style={{
                        color: "var(--Black, #000)",
                        fontFamily,
                        fontWeight: 500,
                      }}
                    >
                      <LocalName en={module.title} ar={module.titleAr} />
                    </span>
                  </button>
                </div>

                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? "opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  {module.lessons.map((lesson, lessonIndex) => {
                    const isActive = activeLessonId === lesson.id;
                    const isComplete = completedIds.has(lesson.id);
                    const lessonTitle = (
                      <LocalName en={lesson.title} ar={lesson.titleAr} />
                    );
                    const lessonName = `${lessonIndex + 1}. `;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => selectLesson(lesson)}
                        dir={arabic ? "rtl" : undefined}
                        className={`flex h-[60px] w-full items-center justify-between border-t border-solid ps-[20px] pe-[16px] text-start transition-colors duration-200 min-[744px]:max-lg:h-[74px] min-[744px]:max-lg:ps-[24px] ${
                          isActive
                            ? "bg-[#64E1FF]"
                            : "bg-white hover:bg-[#64E1FF]"
                        } ${lessonIndex === 0 ? "rounded-t-[30px]" : ""}`}
                        style={{
                          borderColor: "rgba(0, 0, 0, 0.45)",
                          backgroundClip: "padding-box",
                        }}
                        aria-current={isActive ? "true" : undefined}
                      >
                        <p
                          dir={arabic ? "rtl" : undefined}
                          className={`m-0 min-w-0 flex-1 truncate text-[18px] min-[744px]:max-lg:text-[24px] ${
                            arabic ? "text-right" : ""
                          }`}
                          style={{
                            color: "var(--Black, #000)",
                            fontFamily,
                            fontWeight: 400,
                          }}
                        >
                          {lessonName}
                          {lessonTitle}
                        </p>
                        <span
                          className="inline-flex h-[28px] w-[28px] shrink-0 items-center justify-center"
                          aria-hidden={!isComplete}
                          aria-label={isComplete ? "Completed" : undefined}
                        >
                          {isComplete ? <LessonCompleteCheckIcon /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>
      </div>

      <div className="fcl-unit-complete-wrap">
        <div
          className="mt-[40px] hidden h-0 w-[calc(100%+237px)] -ms-[120px] border-0 border-t border-black bg-black opacity-30 lg:block lg:ar:-ms-[120px]"
          aria-hidden
        />
        <div
          className="max-lg:w-full max-[743px]:pt-[35px] min-[744px]:max-lg:pt-[73px] lg:hidden"
          aria-hidden
        >
          <hr className="m-0 h-0 w-full border-0 border-t border-black bg-black opacity-30" />
        </div>
        <div className="fcl-unit-complete-row flex items-center justify-between lg:mt-[45px]">
          <button
            type="button"
            onClick={() => void markCurrentUnitComplete()}
            disabled={unitSaving || isCurrentUnitComplete || persistableUnitLessonIds.length === 0}
            aria-pressed={isCurrentUnitComplete}
            dir={arabic ? "ltr" : undefined}
            className={`inline-flex items-center bg-transparent p-0 text-start disabled:cursor-default ${
              arabic
                ? "max-[743px]:w-full max-[743px]:justify-between min-[744px]:max-lg:ms-auto min-[744px]:max-lg:gap-[20px] lg:gap-[24px]"
                : ""
            }`}
          >
            {arabic ? (
              <>
                <span className="inline-flex max-[743px]:order-1 min-[744px]:max-lg:order-2 lg:order-1">
                  <UnitCompleteCheckIcon filled={isCurrentUnitComplete} />
                </span>
                <span
                  className="fcl-unit-label max-[743px]:order-2 min-[744px]:max-lg:order-1 lg:order-2"
                  style={{
                    color: "var(--Black, #000)",
                    textAlign: "right",
                    fontFamily,
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "normal",
                  }}
                >
                  حدد هذه الوحدة كمكتملة
                </span>
              </>
            ) : (
              <>
                <UnitCompleteCheckIcon filled={isCurrentUnitComplete} />
                <span className="fcl-unit-check-gap">
                  <span
                    className="fcl-unit-label"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily,
                      fontStyle: "normal",
                      fontWeight: 400,
                      lineHeight: "normal",
                    }}
                  >
                    MARK THIS UNIT AS{" "}
                  </span>
                  <span
                    className="fcl-unit-label"
                    style={{
                      color: "var(--Black, #000)",
                      fontFamily,
                      fontStyle: "italic",
                      fontWeight: 500,
                      lineHeight: "normal",
                    }}
                  >
                    COMPLETED
                  </span>
                </span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={goToNextUnit}
            disabled={!nextModule}
            className="fcl-next-unit items-center bg-transparent p-0 disabled:opacity-70 lg:inline-flex"
          >
            {arabic ? (
              <>
                <span
                  style={{
                    color: "var(--Purple, #C44FC9)",
                    fontFamily,
                    fontSize: "18px",
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "120%",
                  }}
                >
                  الوحدة التالية
                </span>
                <span
                  className="inline-flex shrink-0 items-center justify-center"
                  style={{ marginInlineStart: 9, width: 22, height: 22 }}
                >
                  <NextUnitArrowIcon flip />
                </span>
              </>
            ) : (
              <>
                <span
                  style={{
                    color: "var(--Purple, #FF8CFF)",
                    fontFamily,
                    fontSize: "18px",
                    fontStyle: "normal",
                    fontWeight: 400,
                    lineHeight: "120%",
                  }}
                >
                  NEXT UNIT
                </span>
                <span
                  className="inline-flex items-center justify-center"
                  style={{ marginInlineStart: 6, width: 22, height: 22 }}
                >
                  <NextUnitArrowIcon />
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
