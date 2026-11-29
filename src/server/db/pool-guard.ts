/**
 * What the database client does when the connection pool is exhausted.
 *
 * The earlier behaviour latched a process-wide flag after one exhausted pool and
 * from then on answered every query with an empty value (`[]`, `null`, `0`)
 * until the server instance restarted. That turned a capacity problem into
 * silent wrong answers: a paid order looked like "user not found" and was
 * acknowledged to the payment provider without granting access, and writes were
 * reported as saved when nothing was stored.
 *
 * The rule now is that a query either returns real data or throws. While the
 * pool is exhausted the circuit stays open for a short cooldown so requests fail
 * fast with 503 instead of queueing behind a pool that cannot serve them, and it
 * closes again by itself once a query succeeds.
 */
import { AppError } from "@/server/lib/errors";

/**
 * Text that identifies pool exhaustion. Kept specific on purpose: the generic
 * `PrismaClientUnknownRequestError` class name used to be listed here, which
 * classified any unrecognised database error (a bad cast, a missing function)
 * as pool exhaustion and hid it from the logs.
 */
const POOL_MARKERS = [
  "EMAXCONNSESSION",
  "max clients reached",
  "max client connections reached",
  "remaining connection slots are reserved",
  "too many connections",
  "too many clients already",
  "Timed out fetching a new connection from the connection pool",
];

export function isPoolExhaustedText(text: string): boolean {
  const lower = text.toLowerCase();
  return POOL_MARKERS.some((marker) => lower.includes(marker.toLowerCase()));
}

export const DATABASE_BUSY_MESSAGE =
  "The service is busy right now. Please try again in a moment.";

/** 503 so API clients and webhook senders retry instead of treating it as final. */
export function databaseUnavailableError(): AppError {
  return new AppError("UNAVAILABLE", 503, DATABASE_BUSY_MESSAGE, { retryAfterSeconds: 2 });
}

export const POOL_COOLDOWN_MS = 2_000;

export class PoolCircuit {
  private openUntil = 0;
  private trips = 0;

  constructor(
    private readonly cooldownMs: number = POOL_COOLDOWN_MS,
    private readonly now: () => number = Date.now
  ) {}

  /** True while queries should fail fast. Becomes false by itself after the cooldown. */
  isOpen(): boolean {
    return this.now() < this.openUntil;
  }

  /** Record an exhausted pool. Returns how many times the circuit has opened. */
  trip(): number {
    this.openUntil = this.now() + this.cooldownMs;
    this.trips += 1;
    return this.trips;
  }

  /** A query got through, so the pool is serving again. */
  close(): void {
    this.openUntil = 0;
  }

  get tripCount(): number {
    return this.trips;
  }
}
