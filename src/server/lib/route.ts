// file: src/server/lib/route.ts
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "./errors";

// Route handlers differ in their context argument, so the wrapper stays loosely typed.
type RouteHandler = (...args: any[]) => Promise<Response>;

/** Error bodies are per-user and must never be stored by a shared cache. */
const ERROR_HEADERS = { "Cache-Control": "private, no-store" } as const;

/**
 * Convert a thrown error into the JSON error response every API route shares.
 *
 * - `AppError` carries its own status and code.
 * - `ZodError` is a caller mistake, so it is a 400, not a 500. Services validate
 *   with `schema.parse(...)` and rely on this.
 * - Anything else is logged and reported as a generic 500, so internals such as
 *   SQL text or stack traces never reach the client.
 */
export function errorResponse(err: unknown): NextResponse {
  if (err instanceof AppError) {
    const retryAfter = (err.details as { retryAfterSeconds?: number } | undefined)?.retryAfterSeconds;
    return NextResponse.json(
      { error: err.code, message: err.message, details: err.details ?? null },
      {
        status: err.status,
        headers: retryAfter ? { ...ERROR_HEADERS, "Retry-After": String(retryAfter) } : ERROR_HEADERS,
      }
    );
  }
  if (err instanceof ZodError) {
    const flat = err.flatten();
    const message =
      flat.formErrors[0] ?? Object.values(flat.fieldErrors).flat().find(Boolean) ?? "Invalid input";
    return NextResponse.json(
      { error: "BAD_REQUEST", message, details: flat },
      { status: 400, headers: ERROR_HEADERS }
    );
  }
  console.error(err);
  return NextResponse.json(
    { error: "INTERNAL", message: "Unexpected server error" },
    { status: 500, headers: ERROR_HEADERS }
  );
}

/** Wrap a route handler so thrown errors become consistent JSON responses. */
export function handleRoute(fn: RouteHandler): RouteHandler {
  return async (...args: any[]) => {
    try {
      return await fn(...args);
    } catch (err) {
      return errorResponse(err);
    }
  };
}
