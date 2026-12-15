import { NextRequest } from "next/server";
import { publicSearch } from "@/server/content/public.service";
import { RATE_LIMITED_MESSAGE, RATE_LIMITS, consumeRateLimit } from "@/server/security/rate-limit";
import { readRequestContext } from "@/server/security/request-context";

export const dynamic = "force-dynamic";

/** Longer than any course title. Caps the cost of the `ILIKE '%q%'` scan. */
const MAX_QUERY_LENGTH = 80;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 20;

function parseLimit(raw: string | null): number {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) return DEFAULT_LIMIT;
  return Math.min(n, MAX_LIMIT);
}

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  // Nothing to look up, so do not spend a rate-limit write on it.
  if (!q) return Response.json({ tracks: [], courses: [] });

  const { ip } = await readRequestContext();
  const limited = await consumeRateLimit(RATE_LIMITS.searchPerIp, ip);
  if (!limited.allowed) {
    return Response.json(
      { error: "RATE_LIMITED", message: RATE_LIMITED_MESSAGE },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } }
    );
  }

  const result = await publicSearch(q, parseLimit(request.nextUrl.searchParams.get("limit")));
  return Response.json(result);
}
