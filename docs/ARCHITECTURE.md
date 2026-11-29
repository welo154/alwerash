# Alwerash architecture

How the platform is built, which technology does what, and how the files connect.
For a one-entry-per-file reference see [FILE_MAP.md](FILE_MAP.md). For the security and
capacity review see [AUDIT-2026-11.md](AUDIT-2026-11.md).

## What the product is

A subscription learning platform in English and Arabic. Guests browse tracks and courses and
watch the first module of any course free. Members pay once a year for access to everything,
watch video lessons, read article lessons, submit a final assignment per course, and receive
a certificate when a mentor approves it. Staff use three back-office areas: admin (content,
users, submissions, analytics), mentor (review submissions), and instructor (see learners).

Content hierarchy: **Track → Course → Module → Lesson**. A lesson is a video, an article, a
resource, or an intro.

## Technology

| Concern | Technology | Where |
| --- | --- | --- |
| Web framework | Next.js 15 (App Router), React 19, TypeScript | `src/app`, `src/components` |
| Styling | Tailwind CSS 4, a global stylesheet, CSS modules for the certificate | `src/app/globals.css` |
| Animation and carousels | GSAP, Lenis (smooth scroll), Swiper | `src/components/gsap`, `providers`, `learn` |
| Database | PostgreSQL on Supabase, accessed only through Prisma 6 | `prisma/schema.prisma`, `src/server/db/prisma.ts` |
| Sign-in | NextAuth v4 with JWT session cookies; Google OAuth and email + password (Argon2id) | `src/auth.ts`, `src/server/auth` |
| Video | Mux: direct browser upload, HLS streaming with signed URLs, webhooks; hls.js player | `src/server/mux`, `src/server/video`, `src/components/video` |
| Payments | Polar hosted checkout (USD) with a signed webhook. Paymob and Stripe exist only as enum values | `src/server/payments`, `src/app/api/webhooks/polar` |
| Email | Resend | `src/server/email` |
| File uploads | Supabase Storage through its REST API (local disk in development) | `src/server/storage` |
| Validation | Zod | `src/server/content/content.schemas.ts` and per service |
| Analytics | Microsoft Clarity | `src/components/analytics` |
| Tests | Vitest (unit tests beside the code) | `src/**/*.test.ts` |
| Hosting | Vercel, functions in Dublin (`dub1`) | `vercel.json` |
| CI | GitHub Actions: lint, typecheck, build | `.github/workflows/ci.yml` |

There is one deployable application. The top-level `backend/` and `frontend/` folders are an
earlier split version of the project and are not built or imported by anything.

## Layers

```
Browser
  │  pages (HTML), fetch() to /api, server actions (form posts)
  ▼
src/middleware.ts            role-based redirects and coarse API blocking, from the cookie only
  ▼
src/app/**                   pages, layouts, API routes, server actions
  │  call
  ▼
src/server/**                all business rules and every database query
  │  use
  ▼
src/server/db/prisma.ts ──► PostgreSQL (Supabase)
src/server/mux, video   ──► Mux
src/server/email        ──► Resend
src/server/storage      ──► Supabase Storage
src/server/payments     ──► Polar
```

The rule that keeps this manageable: **files in `src/app` and `src/components` never query the
database for business decisions themselves; they call a function in `src/server`.** Client
components (`"use client"`) cannot import from `src/server` at all and reach it through `/api`
routes or server actions.

| Folder | Contains |
| --- | --- |
| `src/app` | Routes. `page.tsx` is a page, `layout.tsx` wraps pages, `route.ts` is an API endpoint, `actions.ts` holds server actions, `loading.tsx` and `error.tsx` are the loading and error states |
| `src/app/api` | JSON endpoints grouped by audience: `admin`, `mentor`, `instructor`, `learning`, `catalog`, `auth`, `profile`, `video`, `webhooks` |
| `src/components` | Reusable React components grouped by area (`auth`, `home`, `landing`, `learn`, `library`, `profile`, `video`, `layout`) |
| `src/server` | Business logic grouped by domain (below) |
| `src/lib` | Small helpers safe to use on both server and client (plans, paths, i18n text) |
| `src/types` | Shared TypeScript types and the NextAuth session type extension |
| `prisma` | Database schema, migrations, seed |
| `scripts` | One-off maintenance scripts, the load test, the file-map generator |

### `src/server` by domain

| Folder | Responsibility |
| --- | --- |
| `auth` | Registration, passwords, password reset, device sessions, the `require*` guards |
| `authz` | `lesson-access.ts`: the single place that decides whether a viewer may see a lesson |
| `security` | Rate limiting, request IP/user-agent hashing, the security event log |
| `db` | The Prisma client, connection-pool handling |
| `content` | Catalog reads (`public.service.ts`), admin writes (`admin.service.ts`), mentor and instructor portals, assignments, student stories |
| `learning`, `progress`, `home` | Progress saving, completion, activity charts, continue-learning cards |
| `certificates` | Issuing and looking up certificates |
| `video`, `mux` | Signed playback, Mux webhooks, uploads |
| `subscription`, `payments` | Entitlements, checkout, Polar |
| `email`, `storage` | Resend emails, file uploads |
| `observability` | Optional per-request database timing (`PERF_TIMING=1`) |
| `lib` | `AppError` and `handleRoute`, shared by every API route |

## Data model

Defined in `prisma/schema.prisma`. The main tables:

| Group | Tables | Notes |
| --- | --- | --- |
| Identity | `users`, `user_roles`, `accounts`, `verification_tokens`, `device_sessions` | A user has one or more roles: LEARNER, INSTRUCTOR, MENTOR, ADMIN. `accounts` links Google sign-ins. `device_sessions` is what makes a JWT cookie revocable |
| Content | `tracks`, `courses`, `modules`, `lessons`, `lesson_video`, `lesson_articles`, `mentors`, `course_instructors`, `student_stories` | `published` flags control public visibility |
| Video pipeline | `video_uploads`, `course_intro_video_uploads`, `video_events` | Track an upload from created to ready; `video_events` makes webhooks idempotent |
| Learning | `lesson_progress`, `user_learning_days`, `user_course_learning_days` | Position and completion per lesson, plus daily watch-time totals for the charts |
| Assessment | `assignments`, `submissions`, `submission_files`, `certificates` | One final assignment per course, one submission per learner per assignment |
| Access | `entitlements`, `subscriptions`, `payment_events`, `checkout_attempts` | `entitlements` (ALL_ACCESS with an expiry) is what actually grants access. `payment_events` makes payment webhooks idempotent |
| Messaging | `threads`, `thread_participants`, `messages` | Used for the note left on a mentor's account when a learner submits |
| Operations | `rate_limit_buckets`, `security_events` | Counters and an audit log; neither stores a raw email or IP |

## How the main flows connect

### Signing in and staying signed in

1. `components/auth/AuthLoginPanel.tsx` calls NextAuth's `signIn`.
2. `app/api/auth/[...nextauth]/route.ts` runs the configuration in `src/auth.ts`. For
   passwords, `authorize` applies two rate limits (`server/security/rate-limit.ts`), checks the
   hash (`server/auth/password.ts`), and logs the result (`server/security/security-events.ts`).
3. The `jwt` callback loads the user's roles from the database and calls
   `registerDeviceSession` (`server/auth/device-session.ts`), storing the new row's id in the
   cookie as `sid`.
4. On later requests `src/middleware.ts` reads the cookie for redirects. Every page and API
   then calls a guard from `server/auth/require.ts`, `server/auth/live-session.ts`, or
   `server/subscription/require-subscription.ts`. These re-read roles and confirm the
   `device_sessions` row is still active, which is how sign-out, password reset, and role
   removal take effect immediately even though the cookie itself is still validly signed.

Middleware decisions are a convenience only. The guards in the page or API are the security
boundary, because the cookie's copy of the roles can be out of date.

### Watching a lesson

1. `app/course-access/[courseId]/page.tsx` calls `requireSubscription` and loads the course
   through `server/content/learn.service.ts`.
2. `components/video/AuthorizedHlsPlayer.tsx` requests `GET /api/video/playback/[lessonId]`.
3. That route calls `getSignedPlaybackForLesson` (`server/video/video.service.ts`), which asks
   `authorizeLessonAccess` (`server/authz/lesson-access.ts`): admin, assigned instructor, free
   first module, or an active entitlement (`server/subscription/access.service.ts`). On success
   it signs a short-lived Mux token (30 minutes unless configured otherwise) and returns the stream URL and a watermark code.
4. `HlsPlayer.tsx` plays the stream **directly from Mux**. Video bytes never pass through this
   application. The player asks for a fresh token before the old one expires, so access is
   re-checked throughout playback.
5. `components/video/ProgressTracker.tsx` sends `PATCH /api/learning/progress/lesson/[lessonId]`
   every 15 seconds while playing. `saveLessonProgress` (`server/learning/progress.service.ts`)
   stores the position, completion, and watch time in one SQL statement.

### Publishing a video (admin)

1. `app/admin/content/components/MuxUploadButton.tsx` asks
   `POST /api/admin/lessons/[lessonId]/upload` for a one-time upload URL
   (`server/mux/mux.service.ts`).
2. The browser uploads the file straight to Mux.
3. Mux calls `POST /api/webhooks/mux`. The signature is checked (`server/video/webhook.ts`) and
   `handleMuxWebhook` records the playback id in `lesson_video`.
4. If the webhook cannot reach the server (local development), the admin page polls
   `GET /api/admin/lessons/[lessonId]/video/sync`, which asks Mux directly.

### Paying

1. `app/subscription/page.tsx` shows plans from `lib/subscription-plans.ts`.
2. `app/subscription/checkout/actions.ts` (`requestCheckout`) creates a Polar checkout
   (`server/payments/polar.ts`) and redirects the browser to Polar.
3. Polar calls `POST /api/webhooks/polar`. After the signature check,
   `grantEntitlementForVerifiedPayment` (`server/subscription/entitlement.service.ts`) claims
   the event in `payment_events` and extends the user's `entitlements` row by 12 months, in one
   transaction. A refund event takes the time back.
4. The success page only waits for the entitlement to appear. Returning from Polar grants
   nothing by itself.

### Final assignment and certificate

1. `components/learning/AssignmentSubmissionPanel.tsx` saves a draft, uploads files
   (`POST /api/learning/submissions/[submissionId]/files`, stored privately through
   `server/storage/object-storage.ts`), and submits.
2. `server/learning/submission.service.ts` emails the course mentor and leaves a message on
   their account.
3. The mentor reviews at `app/mentor/submissions/[submissionId]`. `mentorReviewSubmission`
   (`server/content/mentor.service.ts`) saves feedback; when the status is REVIEWED,
   `issueCertificateForSubmission` (`server/certificates/certificate.service.ts`) creates the
   certificate, viewable by anyone with its code at `/certificates/[code]`.

### Public catalog

Public pages call `server/content/public.service.ts`, whose queries are cached for 60 seconds
with the tag `public-catalog`. Admin writes in `server/content/admin.service.ts` call
`server/content/revalidate-public-paths.ts` to clear that tag and the affected pages.

## Conventions worth keeping

- **API routes** are wrapped in `handleRoute` (`server/lib/route.ts`). Services throw `AppError`
  (or let a Zod validation error escape) and the wrapper turns it into
  `{ error, message, details }` with the right status. Routes do not build error JSON by hand.
- **Authorization** is always the first line of a handler: `requireRole`, `requireAuth`,
  `requireSubscriptionApi`, `requireApiSession`, or `requireMentorSession`.
- **Server actions are public POST endpoints.** Every action re-checks the session and
  permissions itself rather than trusting the page that rendered the form.
- **Identity comes from the session only**, never from a request body or a client-supplied id.
- **Secrets stay server-side.** Nothing secret has a `NEXT_PUBLIC_` prefix.
- **Arabic** uses the `titleAr`/`nameAr` columns for content and `lib/i18n/dictionary.ts` for
  interface text, switched by `components/providers/LocaleProvider.tsx`.
