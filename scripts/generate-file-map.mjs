#!/usr/bin/env node
/**
 * Writes docs/FILE_MAP.md: one entry per source file with what it is for, what
 * it exports, which project files it imports, and which project files import it.
 *
 *   node scripts/generate-file-map.mjs
 *
 * Purposes come from, in order: the PURPOSE table below, the file's own leading
 * comment, then a description derived from the file's role (page, API route,
 * component, test, migration). Re-run after adding or moving files.
 */
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const INCLUDE = /^(src\/|prisma\/|scripts\/|\.github\/workflows\/)|^(next\.config\.ts|vercel\.json|package\.json|tsconfig\.json|vitest\.config\.ts|prisma\.config\.ts|postcss\.config\.mjs|\.eslintrc\.json|\.env\.example)$/;
const SKIP = /\.(png|jpe?g|svg|ico|webp|gif|woff2?|ttf|otf|mp4|pdf)$/i;

/** Hand-written purposes for files whose own comments do not say enough. */
const PURPOSE = {
  "src/auth.ts": "NextAuth configuration: Google and email/password sign-in, the session-cookie (JWT) callbacks that load roles and register a device session, and the `auth()` helper every server file uses to read the current session.",
  "src/middleware.ts": "Runs before every request on the edge. Redirects by role (guest, learner, mentor, instructor, admin), blocks admin/mentor/instructor pages and APIs for the wrong role, and sends old `/learn` URLs to their new home.",
  "src/instrumentation.ts": "Next.js start-up hook. Installs the pool-error log filter and creates the database client when the server boots.",
  "src/app/layout.tsx": "Root layout wrapped around every page: fonts, session provider, language provider, toasts, analytics, smooth scrolling, and the header/footer switcher.",
  "src/app/globals.css": "Global stylesheet: Tailwind import, design tokens (colours, spacing), and shared page-level styles including right-to-left rules for Arabic.",
  "src/server/db/prisma.ts": "Creates the single Prisma database client. Rewrites the connection string (pool size, timeouts, pooler mode), retries when the pool is full, and fails fast with 503 while it stays full.",
  "src/server/lib/errors.ts": "`AppError`: the one error type services throw, carrying an HTTP status and a machine-readable code.",
  "src/server/auth/auth.service.ts": "Account registration: password rules, creating the user, sending the verification email, and answering identically for new and existing emails.",
  "src/server/auth/require.ts": "Guards used by API routes and pages: `requireAuth`, `requireRole`, `requirePageRole`. Each also confirms the device session has not been revoked.",
  "src/server/auth/password.ts": "Password hashing with Argon2id and verification (with legacy bcrypt support), plus a dummy verify so unknown emails take as long as wrong passwords.",
  "src/server/auth/adminUsers.service.ts": "Admin-only account management: create instructor and mentor accounts with temporary passwords, assign instructors to courses.",
  "src/server/auth/mentor-context.ts": "Resolves which mentor profile a signed-in user owns, for the mentor portal's pages and APIs.",
  "src/server/auth/post-auth-next.ts": "Short-lived cookie that remembers where a guest was heading, so they land there after verifying their email and signing in.",
  "src/server/content/public.service.ts": "All read queries for public pages: tracks, courses, course detail, free previews, featured lists, mentors, and search. Cached for 60 seconds and tagged so admin edits refresh them.",
  "src/server/content/admin.service.ts": "All admin create/update/delete operations for tracks, courses, modules, lessons, articles, and mentors, with input validation.",
  "src/server/content/content.schemas.ts": "Zod validation schemas for every admin content form (track, course, module, lesson, assignment, mentor).",
  "src/server/content/learn.service.ts": "Reads for the signed-in learning experience: a course with its modules and lessons, plus the learner's progress and which lessons are unlocked.",
  "src/server/content/mentor.service.ts": "Mentor portal data: the mentor's courses, learner counts, submissions to review, and saving a review (which issues the certificate when approved).",
  "src/server/content/instructor.service.ts": "Instructor portal data: courses the instructor is assigned to and the learners in each.",
  "src/server/content/assignment.service.ts": "Create, edit, delete, and read the final assignment attached to a course.",
  "src/server/content/admin-submissions.service.ts": "Admin views of learner submissions and issued certificates: lists, filters, and counts.",
  "src/server/content/admin-analytics.service.ts": "Admin analytics: total watch time and learner count per course.",
  "src/server/content/student-stories.service.ts": "Create, edit, list, and delete the student testimonial cards shown on public pages.",
  "src/server/content/revalidate-public-paths.ts": "Tells Next.js which cached public pages to rebuild after an admin edits content.",
  "src/server/learning/progress.service.ts": "Saves where a learner is in a video, marks lessons complete, credits daily watch time, and calculates course and track progress percentages.",
  "src/server/learning/progress.schemas.ts": "Zod schemas for the progress API request and response bodies.",
  "src/server/learning/submission.service.ts": "Learner side of the final assignment: save a draft, attach files, submit for review, notify the mentor, and decide who may download a submitted file.",
  "src/server/progress/course-progress.service.ts": "Which lessons a learner has completed in a course, which are unlocked, and the `Mark as complete` write.",
  "src/server/home/continue-learning.service.ts": "Builds the `Continue learning` cards on the signed-in home page from the learner's most recent progress.",
  "src/server/home/learning-activity.service.ts": "Weekly and monthly watch-time summaries for the home page activity charts, read from the daily aggregate tables.",
  "src/server/home/user-learning-progress.service.ts": "One overall progress percentage for a learner across everything they have started.",
  "src/server/email/resend.client.ts": "Sends every transactional email through Resend: verification, password reset, account-exists notice, device-replaced notice, and assignment notifications.",
  "src/server/email/verification.service.ts": "Creates and checks the one-time email verification link.",
  "src/server/mux/mux.service.ts": "Talks to Mux for uploads: creates direct-upload URLs for lesson and intro videos and syncs an upload's status when the webhook cannot reach the server.",
  "src/server/mux/config.ts": "Reads the Mux environment variables and reports which parts (API, webhook, signed playback) are configured.",
  "src/server/video/video.service.ts": "Issues short-lived signed playback URLs after checking access, and processes Mux webhooks that say an uploaded video is ready.",
  "src/server/video/mux.ts": "Mux client used for signing playback tokens, plus the token lifetime rules.",
  "src/server/payments/polar.ts": "Creates a Polar hosted checkout for the membership. Access is granted later by the webhook, never by this call.",
  "src/server/subscription/subscribe.service.ts": "Reads a user's subscription status for display, plus the development-only self-grant entry point.",
  "src/server/subscription/require-subscription.ts": "Guards for paid pages and APIs: signed in, device not revoked, and an active subscription (admins pass).",
  "src/server/user/readProfile.ts": "Reads a user's profile fields (name, profession, bio, skills) for the profile page.",
  "src/server/user/readProfession.ts": "Reads a user's profession for the session cookie.",
  "src/server/storage/submission-files.ts": "The storage path prefix for submission files.",
  "src/lib/subscription-plans.ts": "The membership plans and prices shown on the pricing page and used by checkout.",
  "src/lib/i18n/dictionary.ts": "English and Arabic text for shared interface strings.",
  "src/lib/catalog-cover-images.ts": "Chooses the cover image for a track or course card, with fallbacks when none is set.",
  "src/lib/learning-activity.ts": "Types and empty-state helpers for the activity charts, shared by server and client.",
  "src/lib/site-url.ts": "The site's public base URL for sitemap and metadata.",
  "src/lib/fonts/pangea.ts": "Loads the Pangea brand font and exposes it as a CSS variable.",
  "prisma/schema.prisma": "The database schema: every table, column, relation, and index. Prisma generates the typed database client from this file.",
  "prisma/seed.ts": "Creates the first admin account and starter content in an empty database.",
  "next.config.ts": "Next.js configuration: security headers, content security policy (report-only), allowed image hosts, and Prisma packaging for Vercel.",
  "prisma.config.ts": "Prisma CLI configuration: where the schema and migrations live and how the seed script runs.",
  "postcss.config.mjs": "PostCSS configuration that enables Tailwind CSS.",
  ".eslintrc.json": "ESLint rules (Next.js defaults).",
  "vercel.json": "Vercel deployment settings: runs the server functions in Dublin (dub1), next to the database.",
  "package.json": "Dependencies and the npm scripts (dev, build, test, database, one-off maintenance scripts).",
  "tsconfig.json": "TypeScript settings, including the `@/` alias for `src/`.",
  "vitest.config.ts": "Test runner settings: runs `src/**/*.test.ts` in Node.",
  ".env.example": "Template listing every environment variable the app reads, with setup notes.",
  ".github/workflows/ci.yml": "GitHub Actions: lint, typecheck, and build on every push and pull request.",
};

const files = execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8", maxBuffer: 1 << 26 })
  .split("\n")
  .map((f) => f.trim())
  .filter((f) => f && INCLUDE.test(f) && !SKIP.test(f) && existsSync(path.join(ROOT, f)));

const fileSet = new Set(files);

function resolveImport(from, spec) {
  let base;
  if (spec.startsWith("@/")) base = "src/" + spec.slice(2);
  else if (spec.startsWith(".")) base = path.posix.join(path.posix.dirname(from), spec);
  else return null;
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, `${base}.mjs`, `${base}/index.ts`, `${base}/index.tsx`, `${base}.css`]) {
    if (fileSet.has(candidate)) return candidate;
  }
  return null;
}

function leadingComment(text) {
  const t = text.replace(/^﻿/, "").replace(/^\s*["']use (client|server)["'];?\s*/, "");
  const block = t.match(/^\s*\/\*\*?([\s\S]*?)\*\//);
  let raw = null;
  if (block) raw = block[1].split("\n").map((l) => l.replace(/^\s*\*\s?/, "")).join("\n");
  else {
    const lines = [];
    for (const line of t.split("\n")) {
      const m = line.match(/^\s*(?:\/\/|--|#)\s?(.*)$/);
      if (!m) break;
      lines.push(m[1]);
    }
    if (lines.length) raw = lines.join("\n");
  }
  if (!raw) return null;
  const para = raw
    .split("\n")
    .filter((l) => !/^\s*file:\s/.test(l) && !/^!/.test(l))
    .join("\n")
    .trim()
    .split(/\n\s*\n/)[0]
    ?.replace(/\s+/g, " ")
    .trim();
  if (!para || para.length < 12) return null;
  return para.length > 300 ? `${para.slice(0, 297)}…` : para;
}

function exportsOf(text) {
  const names = new Set();
  for (const m of text.matchAll(/^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|const|let|class|type|interface|enum)\s+([A-Za-z0-9_$]+)/gm)) {
    names.add(m[1]);
  }
  for (const m of text.matchAll(/^export\s*\{([^}]+)\}/gm)) {
    for (const part of m[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name) names.add(name);
    }
  }
  return [...names];
}

function routeOf(file) {
  const rel = file.replace(/^src\/app/, "").replace(/\/(page|layout|loading|error|route|not-found|global-error)\.(tsx|ts)$/, "");
  const url = rel.split("/").filter((seg) => !/^\(.*\)$/.test(seg)).join("/");
  return url || "/";
}

function derivedPurpose(file, text, exported) {
  const base = path.posix.basename(file);
  if (/\.test\.tsx?$/.test(file)) return `Unit tests for \`${base.replace(/\.test\.(tsx?)$/, ".$1")}\`.`;
  if (file.startsWith("prisma/migrations/")) {
    const name = file.split("/")[2].replace(/^\d+_/, "").replace(/_/g, " ");
    return `Database migration: ${name}.`;
  }
  if (file.startsWith("src/app/")) {
    const url = routeOf(file);
    if (base === "route.ts") {
      const methods = [...text.matchAll(/^export\s+(?:const|async function)\s+(GET|POST|PUT|PATCH|DELETE)\b/gm)].map((m) => m[1]);
      const reexport = text.match(/as\s+(GET|POST)\b/g)?.map((s) => s.replace(/as\s+/, "")) ?? [];
      const all = [...new Set([...methods, ...reexport])];
      const doc = text.match(/\/\*\*\s*([\s\S]*?)\*\//)?.[1]
        ?.split(/\r?\n/).map((l) => l.replace(/^\s*\*\s?/, "")).join(" ").replace(/\s+/g, " ").trim();
      const detail = doc && doc.length > 12 ? ` ${doc.length > 240 ? `${doc.slice(0, 237)}…` : doc}` : "";
      return `API endpoint \`${all.join(", ") || "handler"} ${url}\`.${detail}`;
    }
    if (base === "page.tsx") return `Page shown at \`${url}\`.`;
    if (base === "layout.tsx") return `Layout wrapped around every page under \`${url}\`.`;
    if (base === "loading.tsx") return `Loading placeholder shown while \`${url}\` renders.`;
    if (base === "error.tsx" || base === "global-error.tsx") return `Error screen shown when \`${url}\` fails to render.`;
    if (base === "not-found.tsx") return "The 404 page.";
    if (base === "actions.ts") return `Server actions (form handlers that run on the server) for \`${url.replace(/\/actions\.ts$/, "")}\`.`;
    if (base === "robots.ts") return "Generates robots.txt.";
    if (base === "sitemap.ts") return "Generates sitemap.xml from published tracks and courses.";
  }
  if (file.startsWith("scripts/")) return `One-off maintenance script: ${base.replace(/\.(ts|mjs|cjs|sql)$/, "").replace(/-/g, " ")}.`;
  const client = /^\s*["']use client["']/.test(text);
  if (/\.tsx$/.test(file)) {
    const main = exported.filter((n) => /^[A-Z]/.test(n) && !/(Props|Type|Dto)$/.test(n)).slice(0, 3).join(", ") || base.replace(/\.tsx$/, "");
    return `${client ? "Client" : "Server"} React component: ${main}.`;
  }
  if (/^use[A-Z]/.test(base)) return `React hook \`${base.replace(/\.ts$/, "")}\`.`;
  if (/\.css$/.test(file)) return "Stylesheet.";
  if (/types?\b/.test(file) || file.startsWith("src/types/")) return "Shared TypeScript types.";
  return null;
}

const entries = new Map();
for (const file of files) {
  const text = /\.(ts|tsx|mjs|cjs|js|css|sql|prisma|json|yml)$/.test(file) || file === ".env.example" ? readFileSync(path.join(ROOT, file), "utf8") : "";
  const isCode = /\.(ts|tsx|mjs|cjs)$/.test(file);
  const imports = new Set();
  const packages = new Set();
  if (isCode) {
    for (const m of text.matchAll(/(?:import|export)\s[^;]*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|^import\s+["']([^"']+)["']/gm)) {
      const spec = m[1] ?? m[2] ?? m[3];
      const resolved = resolveImport(file, spec);
      if (resolved && resolved !== file) imports.add(resolved);
      else if (!spec.startsWith(".") && !spec.startsWith("@/")) {
        packages.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      }
    }
  }
  const exported = isCode ? exportsOf(text) : [];
  const purpose =
    PURPOSE[file] ??
    (isCode || /\.(css|sql)$/.test(file) ? leadingComment(text) : null) ??
    derivedPurpose(file, text, exported) ??
    (exported.length ? `Exports ${exported.slice(0, 4).map((n) => `\`${n}\``).join(", ")}.` : "—");
  entries.set(file, { purpose, exported, imports: [...imports].sort(), packages: [...packages].sort(), usedBy: [], lines: text ? text.split("\n").length : 0 });
}
for (const [file, entry] of entries) for (const dep of entry.imports) entries.get(dep)?.usedBy.push(file);

const SECTIONS = [
  ["Project configuration", (f) => !f.includes("/") || f.startsWith(".github/")],
  ["Database: schema, seed, migrations (`prisma/`)", (f) => f.startsWith("prisma/")],
  ["Entry points (`src/` root)", (f) => /^src\/[^/]+$/.test(f)],
  ["Server: authentication (`src/server/auth`, `authz`)", (f) => /^src\/server\/(auth|authz)\//.test(f)],
  ["Server: security (`src/server/security`)", (f) => f.startsWith("src/server/security/")],
  ["Server: database and observability", (f) => /^src\/server\/(db|observability|lib)\//.test(f)],
  ["Server: content and catalog (`src/server/content`)", (f) => f.startsWith("src/server/content/")],
  ["Server: learning, progress, home", (f) => /^src\/server\/(learning|progress|home|certificates|user)\//.test(f)],
  ["Server: video (`src/server/video`, `mux`)", (f) => /^src\/server\/(video|mux)\//.test(f)],
  ["Server: payments and subscription", (f) => /^src\/server\/(payments|subscription)\//.test(f)],
  ["Server: email and file storage", (f) => /^src\/server\/(email|storage)\//.test(f)],
  ["Shared helpers and types (`src/lib`, `src/types`)", (f) => /^src\/(lib|types)\//.test(f)],
  ["API routes (`src/app/api`)", (f) => f.startsWith("src/app/api/")],
  ["Pages: admin (`src/app/admin`)", (f) => f.startsWith("src/app/admin/")],
  ["Pages: mentor and instructor portals", (f) => /^src\/app\/(mentor|instructor)\//.test(f)],
  ["Pages: public and learner (`src/app`)", (f) => f.startsWith("src/app/")],
  ["Components (`src/components`)", (f) => f.startsWith("src/components/")],
  ["Maintenance and test scripts (`scripts/`)", (f) => f.startsWith("scripts/")],
];

const short = (f) => f.replace(/^src\//, "");
const list = (items, max = 8) =>
  items.length === 0 ? "—" : items.slice(0, max).map((f) => `\`${short(f)}\``).join(", ") + (items.length > max ? ` and ${items.length - max} more` : "");

let out = `# File map

Generated by \`node scripts/generate-file-map.mjs\`. Do not edit by hand; re-run the script.

${files.length} files. Each entry says what the file is for, what it exports, which project files it
imports (**Uses**), and which project files import it (**Used by**). Paths under \`src/\` are shown
without the \`src/\` prefix. Start with [ARCHITECTURE.md](ARCHITECTURE.md) for the overall picture.

`;
const seen = new Set();
for (const [title, match] of SECTIONS) {
  const group = files.filter((f) => !seen.has(f) && match(f));
  if (group.length === 0) continue;
  group.forEach((f) => seen.add(f));
  out += `\n## ${title}\n\n`;
  for (const file of group) {
    const e = entries.get(file);
    out += `### \`${file}\`\n\n${e.purpose}\n\n`;
    const facts = [];
    if (e.exported.length) facts.push(`- **Exports:** ${e.exported.slice(0, 10).map((n) => `\`${n}\``).join(", ")}${e.exported.length > 10 ? ` and ${e.exported.length - 10} more` : ""}`);
    if (e.imports.length) facts.push(`- **Uses:** ${list(e.imports)}`);
    if (e.usedBy.length) facts.push(`- **Used by:** ${list(e.usedBy.sort())}`);
    if (e.packages.length) facts.push(`- **Libraries:** ${e.packages.map((p) => `\`${p}\``).join(", ")}`);
    if (facts.length) out += `${facts.join("\n")}\n\n`;
  }
}

writeFileSync(path.join(ROOT, "docs", "FILE_MAP.md"), out);

const unused = files.filter((f) => {
  const e = entries.get(f);
  return /^src\/(server|lib|components)\/.*\.(ts|tsx)$/.test(f) && !/\.test\.ts$/.test(f) && e.usedBy.length === 0;
});
console.log(`Wrote docs/FILE_MAP.md (${files.length} files).`);
console.log(`Files under server/lib/components that nothing imports (${unused.length}):`);
for (const f of unused) console.log(`  ${f}`);
