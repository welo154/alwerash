import { describe, expect, it } from "vitest";
import { AppError } from "@/server/lib/errors";
import { PoolCircuit, databaseUnavailableError, isPoolExhaustedText } from "./pool-guard";

describe("isPoolExhaustedText", () => {
  it("recognises pooler and Prisma pool exhaustion", () => {
    expect(isPoolExhaustedText("FATAL: MaxClientsInSessionMode: max clients reached")).toBe(true);
    expect(isPoolExhaustedText("code: EMAXCONNSESSION")).toBe(true);
    expect(
      isPoolExhaustedText("Timed out fetching a new connection from the connection pool.")
    ).toBe(true);
    expect(isPoolExhaustedText("FATAL: sorry, too many clients already")).toBe(true);
  });

  it("does not treat an unrelated database error as pool exhaustion", () => {
    expect(
      isPoolExhaustedText('PrismaClientUnknownRequestError: invalid input syntax for type integer: "x"')
    ).toBe(false);
    expect(isPoolExhaustedText("Unique constraint failed on the fields: (`email`)")).toBe(false);
  });
});

describe("PoolCircuit", () => {
  it("fails fast during the cooldown and recovers by itself afterwards", () => {
    let now = 1_000;
    const circuit = new PoolCircuit(2_000, () => now);
    expect(circuit.isOpen()).toBe(false);

    circuit.trip();
    expect(circuit.isOpen()).toBe(true);
    now += 1_999;
    expect(circuit.isOpen()).toBe(true);
    now += 2;
    expect(circuit.isOpen()).toBe(false);
  });

  it("closes as soon as a query succeeds", () => {
    const circuit = new PoolCircuit(60_000, () => 0);
    circuit.trip();
    circuit.close();
    expect(circuit.isOpen()).toBe(false);
    expect(circuit.tripCount).toBe(1);
  });
});

describe("databaseUnavailableError", () => {
  it("is a retryable 503, never a 4xx a webhook would treat as final", () => {
    const error = databaseUnavailableError();
    expect(error).toBeInstanceOf(AppError);
    expect(error.status).toBe(503);
    expect(error.code).toBe("UNAVAILABLE");
  });
});
