#!/usr/bin/env node
/**
 * Capacity test for the Alwerash web app. No dependencies: Node 20+ only.
 *
 *   node scripts/loadtest/run.mjs                      guest browsing against http://localhost:3070
 *   node scripts/loadtest/run.mjs --stages 5,10,25,50  choose the concurrency steps
 *   node scripts/loadtest/run.mjs --scenario learner   signed-in learner (needs credentials, see below)
 *
 * What it measures
 *   Each stage keeps N virtual users busy for --duration seconds. A virtual user
 *   runs the scenario's steps in a loop with a short think time between steps.
 *   For every stage it reports requests/second, the error rate, and p50/p95/p99
 *   latency per step, then names the last stage that stayed healthy
 *   (errors <= 1% and p95 <= --p95 ms).
 *
 * What it does not measure
 *   Video delivery. MP4s are uploaded to Mux and streamed from Mux's CDN, so
 *   video bytes never pass through this app. The app's share of playback is one
 *   token request per viewer every ~20 minutes plus one progress save every 15
 *   seconds, which is exactly what the learner scenario exercises.
 *
 * Scenarios
 *   guest    Public pages and public APIs. Read-only apart from rate-limit counters.
 *   learner  Signs in, opens /home, then repeats playback-token + progress-save.
 *            WRITES progress rows for that account. Use a throwaway account:
 *              LOADTEST_EMAIL, LOADTEST_PASSWORD   an existing verified, subscribed learner
 *              LOADTEST_LESSON_ID                  a published video lesson id
 *            All virtual users share the one account, so this measures request
 *            cost, not per-user row growth. Leave DEVICE_SESSION_ENFORCEMENT off.
 *
 * Safety
 *   Refuses any target that is not localhost unless --allow-remote is passed.
 *   Never point it at production. Rate limits apply per IP, so a single machine
 *   will be limited on /api/search (120/min); the script reports 429s separately
 *   and does not count them as failures.
 */
import { performance } from "node:perf_hooks";
import { writeFileSync } from "node:fs";

const args = parseArgs(process.argv.slice(2));
const BASE = (args.base ?? "http://localhost:3070").replace(/\/$/, "");
const STAGES = (args.stages ?? "5,10,25,50").split(",").map(Number).filter((n) => n > 0);
const DURATION_S = Number(args.duration ?? 20);
const THINK_MS = Number(args.think ?? 200);
const P95_LIMIT_MS = Number(args.p95 ?? 1500);
const TIMEOUT_MS = Number(args.timeout ?? 15000);
const SCENARIO = args.scenario ?? "guest";
const OUT = args.out ?? null;

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) out[key] = true;
    else {
      out[key] = next;
      i += 1;
    }
  }
  return out;
}

function assertSafeTarget() {
  const host = new URL(BASE).hostname;
  const local = host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host.endsWith(".localhost");
  if (!local && !args["allow-remote"]) {
    console.error(`Refusing to load-test ${host}. Pass --allow-remote only for a staging copy you own.`);
    process.exit(2);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

class Recorder {
  constructor() {
    this.steps = new Map();
  }
  add(step, ms, outcome) {
    let s = this.steps.get(step);
    if (!s) {
      s = { times: [], ok: 0, limited: 0, failed: 0, statuses: {} };
      this.steps.set(step, s);
    }
    s.times.push(ms);
    s[outcome] += 1;
  }
  status(step, code) {
    const s = this.steps.get(step);
    if (s) s.statuses[code] = (s.statuses[code] ?? 0) + 1;
  }
}

/** One timed request. 429 is reported separately: it is the limiter working, not a failure. */
async function timed(recorder, step, url, init = {}) {
  const started = performance.now();
  let status = 0;
  let body = null;
  try {
    const res = await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) });
    status = res.status;
    body = await res.text();
  } catch {
    status = 0;
  }
  const ms = performance.now() - started;
  const outcome = status === 429 ? "limited" : status >= 200 && status < 400 ? "ok" : "failed";
  recorder.add(step, ms, outcome);
  recorder.status(step, status);
  return { status, body };
}

// ---------------------------------------------------------------- scenarios

async function discoverCatalog() {
  const res = await fetch(`${BASE}/api/catalog/tracks`).catch(() => null);
  if (!res?.ok) return { trackSlugs: [], courseIds: [] };
  const data = await res.json();
  const tracks = data.tracks ?? [];
  const trackSlugs = tracks.map((t) => t.slug).filter(Boolean);
  const courseIds = [];
  for (const slug of trackSlugs.slice(0, 5)) {
    const r = await fetch(`${BASE}/api/catalog/tracks/${encodeURIComponent(slug)}`).catch(() => null);
    if (!r?.ok) continue;
    const t = (await r.json()).track;
    for (const c of t?.courses ?? []) if (c?.id) courseIds.push(c.id);
  }
  return { trackSlugs, courseIds };
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function guestScenario(catalog) {
  const steps = [
    ["GET /", () => `${BASE}/`],
    ["GET /course", () => `${BASE}/course`],
    ["GET /subscription", () => `${BASE}/subscription`],
    ["GET /api/catalog/tracks", () => `${BASE}/api/catalog/tracks`],
    ["GET /api/stats", () => `${BASE}/api/stats`],
    ["GET /api/search", () => `${BASE}/api/search?q=${pick(["design", "motion", "ui", "brand"])}`],
  ];
  if (catalog.trackSlugs.length) {
    steps.push(["GET /tracks/[slug]", () => `${BASE}/tracks/${encodeURIComponent(pick(catalog.trackSlugs))}`]);
  }
  if (catalog.courseIds.length) {
    steps.push(["GET /course/[id]", () => `${BASE}/course/${encodeURIComponent(pick(catalog.courseIds))}`]);
  }
  return {
    name: "guest",
    setup: async () => ({}),
    steps: steps.map(([name, url]) => ({ name, run: (rec) => timed(rec, name, url()) })),
  };
}

/** NextAuth credentials sign-in: fetch the CSRF token, post the form, keep the cookies. */
async function signIn(email, password) {
  const jar = new Map();
  const keep = (res) => {
    for (const line of res.headers.getSetCookie?.() ?? []) {
      const [pair] = line.split(";");
      const eq = pair.indexOf("=");
      if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1));
    }
  };
  const cookieHeader = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");

  const csrfRes = await fetch(`${BASE}/api/auth/csrf`);
  keep(csrfRes);
  const { csrfToken } = await csrfRes.json();
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    redirect: "manual",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookieHeader() },
    body: new URLSearchParams({ csrfToken, email, password, json: "true", callbackUrl: `${BASE}/home` }),
  });
  keep(res);
  const hasSession = [...jar.keys()].some((k) => k.includes("session-token"));
  if (!hasSession) throw new Error("Sign-in failed: check LOADTEST_EMAIL / LOADTEST_PASSWORD and that the email is verified");
  return cookieHeader();
}

function learnerScenario() {
  const email = process.env.LOADTEST_EMAIL;
  const password = process.env.LOADTEST_PASSWORD;
  const lessonId = process.env.LOADTEST_LESSON_ID;
  if (!email || !password || !lessonId) {
    console.error("The learner scenario needs LOADTEST_EMAIL, LOADTEST_PASSWORD and LOADTEST_LESSON_ID.");
    process.exit(2);
  }
  let cookie = "";
  let position = 0;
  return {
    name: "learner",
    setup: async () => {
      cookie = await signIn(email, password);
      return {};
    },
    steps: [
      { name: "GET /home", run: (rec) => timed(rec, "GET /home", `${BASE}/home`, { headers: { Cookie: cookie } }) },
      {
        name: "GET playback token",
        run: (rec) =>
          timed(rec, "GET playback token", `${BASE}/api/video/playback/${encodeURIComponent(lessonId)}`, {
            headers: { Cookie: cookie },
          }),
      },
      {
        name: "PATCH progress",
        run: (rec) => {
          position = (position + 15) % 600;
          return timed(rec, "PATCH progress", `${BASE}/api/learning/progress/lesson/${encodeURIComponent(lessonId)}`, {
            method: "PATCH",
            headers: { Cookie: cookie, "Content-Type": "application/json" },
            body: JSON.stringify({ positionSeconds: position, durationSeconds: 1200, watchedSecondsTotal: position }),
          });
        },
      },
    ],
  };
}

// ---------------------------------------------------------------- runner

async function runStage(scenario, users) {
  const recorder = new Recorder();
  const deadline = performance.now() + DURATION_S * 1000;
  const started = performance.now();

  await Promise.all(
    Array.from({ length: users }, async (_, i) => {
      await sleep((i / users) * Math.min(2000, THINK_MS * 5)); // ramp in, do not start all at once
      let n = i;
      while (performance.now() < deadline) {
        const step = scenario.steps[n % scenario.steps.length];
        n += 1;
        await step.run(recorder);
        if (THINK_MS > 0) await sleep(THINK_MS * (0.5 + Math.random()));
      }
    })
  );

  const seconds = (performance.now() - started) / 1000;
  const rows = [];
  let total = 0;
  let failed = 0;
  let limited = 0;
  const all = [];
  for (const [name, s] of recorder.steps) {
    const sorted = [...s.times].sort((a, b) => a - b);
    total += sorted.length;
    failed += s.failed;
    limited += s.limited;
    all.push(...sorted);
    rows.push({
      step: name,
      requests: sorted.length,
      failed: s.failed,
      limited: s.limited,
      p50: Math.round(percentile(sorted, 50)),
      p95: Math.round(percentile(sorted, 95)),
      p99: Math.round(percentile(sorted, 99)),
      statuses: s.statuses,
    });
  }
  all.sort((a, b) => a - b);
  const counted = total - limited;
  return {
    users,
    seconds: Math.round(seconds),
    requests: total,
    rps: Number((total / seconds).toFixed(1)),
    errorRate: counted > 0 ? Number(((failed / counted) * 100).toFixed(2)) : 0,
    limited,
    p50: Math.round(percentile(all, 50)),
    p95: Math.round(percentile(all, 95)),
    p99: Math.round(percentile(all, 99)),
    rows,
  };
}

function printStage(stage) {
  const healthy = stage.errorRate <= 1 && stage.p95 <= P95_LIMIT_MS;
  console.log(
    `\n== ${stage.users} concurrent users  ${stage.rps} req/s  errors ${stage.errorRate}%  ` +
      `p50 ${stage.p50}ms  p95 ${stage.p95}ms  p99 ${stage.p99}ms  ` +
      `${stage.limited ? `rate-limited ${stage.limited}  ` : ""}${healthy ? "HEALTHY" : "DEGRADED"}`
  );
  for (const r of stage.rows) {
    const codes = Object.entries(r.statuses).map(([c, n]) => `${c === "0" ? "timeout/conn" : c}×${n}`).join(" ");
    console.log(
      `   ${r.step.padEnd(26)} n=${String(r.requests).padEnd(5)} p50 ${String(r.p50).padStart(5)}ms  ` +
        `p95 ${String(r.p95).padStart(5)}ms  p99 ${String(r.p99).padStart(5)}ms  ${codes}`
    );
  }
  return healthy;
}

async function main() {
  assertSafeTarget();
  console.log(`Target ${BASE}   scenario ${SCENARIO}   stages ${STAGES.join(",")}   ${DURATION_S}s each`);

  const probe = await fetch(`${BASE}/api/catalog/tracks`).catch(() => null);
  if (!probe) {
    console.error(`Nothing is answering at ${BASE}. Start the app first (npm run build && npm run start -- -p 3070).`);
    process.exit(2);
  }

  const scenario = SCENARIO === "learner" ? learnerScenario() : guestScenario(await discoverCatalog());
  await scenario.setup();

  // Warm caches and JIT so the first stage is not measuring cold starts.
  const warm = new Recorder();
  for (const step of scenario.steps) await step.run(warm);

  const results = [];
  let lastHealthy = null;
  for (const users of STAGES) {
    const stage = await runStage(scenario, users);
    results.push(stage);
    const healthy = printStage(stage);
    if (healthy) lastHealthy = stage;
    else if (!args["keep-going"]) {
      console.log("\nStopping: this stage is past the healthy limit. Pass --keep-going to continue anyway.");
      break;
    }
    await sleep(2000);
  }

  console.log("\n---- Result");
  if (lastHealthy) {
    console.log(
      `Healthy up to ${lastHealthy.users} concurrent users on this machine: ` +
        `${lastHealthy.rps} req/s, p95 ${lastHealthy.p95}ms, errors ${lastHealthy.errorRate}%.`
    );
  } else {
    console.log("No stage stayed healthy. Lower --stages or look at the per-step numbers above.");
  }
  console.log(`Healthy means errors <= 1% and p95 <= ${P95_LIMIT_MS}ms.`);

  if (OUT) {
    writeFileSync(OUT, JSON.stringify({ base: BASE, scenario: SCENARIO, durationSeconds: DURATION_S, thinkMs: THINK_MS, results }, null, 2));
    console.log(`Raw results written to ${OUT}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
