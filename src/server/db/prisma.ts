import { PrismaClient } from "@prisma/client";
import {
  PoolCircuit,
  databaseUnavailableError,
  isPoolExhaustedText,
} from "@/server/db/pool-guard";
import { silencePoolErrors } from "@/server/db/silence-pool-errors";
import { beginQuery, reportPoolDegraded } from "@/server/observability/query-timing";

silencePoolErrors();

const isDev = process.env.NODE_ENV !== "production";

/**
 * Prisma's client-side pool size.
 *
 * A pool of 1 makes every query wait for the one before it, which silently
 * serializes the `Promise.all` concurrency in page code. Overridable via
 * DB_CONNECTION_LIMIT so that effect can be measured against a real database
 * without editing code; the historical defaults are unchanged.
 *
 * The Supabase session pooler (:5432) has a total pool_size of 15 shared across
 * all clients, so check the pooler mode before raising this much.
 */
function resolveConnectionLimit(): number {
  const raw = process.env.DB_CONNECTION_LIMIT?.trim();
  if (raw && /^\d+$/.test(raw)) {
    const parsed = Number(raw);
    if (parsed >= 1 && parsed <= 20) return parsed;
  }
  return isDev ? 5 : 1;
}

function stripEnvValue(raw: string): string {
  let s = raw.trim().replace(/^\uFEFF/, "");
  if (s.startsWith("DATABASE_URL=")) s = s.slice("DATABASE_URL=".length).trim();
  if (s.startsWith("DIRECT_URL=")) s = s.slice("DIRECT_URL=".length).trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function errorText(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name} ${error.message} ${error.stack ?? ""}`;
  }
  return String(error);
}

function isPoolError(error: unknown): boolean {
  return isPoolExhaustedText(errorText(error));
}

const POOL_RETRY_DELAYS_MS = [200, 500];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Avoid `new URL()` — passwords with `@` / `#` make that parser fail and skip pool settings. */
function rewriteRuntimeUrl(connectionString: string): string {
  const protoEnd = connectionString.indexOf("://");
  if (protoEnd < 0) return connectionString;
  const protocol = connectionString.slice(0, protoEnd + 3);
  const after = connectionString.slice(protoEnd + 3);
  const slash = after.indexOf("/");
  const hostPart = slash === -1 ? after : after.slice(0, slash);
  const pathAndQuery = slash === -1 ? "" : after.slice(slash);

  const at = hostPart.lastIndexOf("@");
  const userinfo = at === -1 ? "" : hostPart.slice(0, at + 1);
  const hostPort = at === -1 ? hostPart : hostPart.slice(at + 1);

  let host = hostPort;
  let port = "";
  const colon = hostPort.lastIndexOf(":");
  if (colon !== -1 && !hostPort.endsWith("]")) {
    host = hostPort.slice(0, colon);
    port = hostPort.slice(colon + 1);
  }

  const isPooler = host.includes("pooler.supabase.com");
  // Honour the configured port. This previously forced pooler hosts onto :6543,
  // which in turn forced `pgbouncer=true` below; that disables prepared-statement
  // reuse and measured ~280 ms of protocol overhead on *every* query — `SELECT 1`
  // took 341 ms against a 70 ms network floor. See docs/performance/00-measurement.md.
  //
  // Session mode (:5432) shares a pool_size of 15 across all clients, so keep
  // `connection_limit` low per instance. Set the port to 6543 in DATABASE_URL if
  // you need transaction-mode headroom for many concurrent serverless instances.
  if (!port) port = "5432";

  const qIndex = pathAndQuery.indexOf("?");
  const path = qIndex === -1 ? pathAndQuery || "/postgres" : pathAndQuery.slice(0, qIndex);
  const query = qIndex === -1 ? "" : pathAndQuery.slice(qIndex + 1);
  const params = new URLSearchParams(query);
  params.set("connection_limit", String(resolveConnectionLimit()));
  params.set("pool_timeout", "20");
  // Required in transaction mode, where prepared statements collide across pooled
  // connections. Costly, so only applied when that port is explicitly configured.
  if (port === "6543") {
    params.set("pgbouncer", "true");
  }
  if (isPooler && !params.get("sslmode")) {
    params.set("sslmode", "require");
  }
  if (!params.get("connect_timeout")) {
    params.set("connect_timeout", "10");
  }

  return `${protocol}${userinfo}${host}:${port}${path}?${params.toString()}`;
}

function rewriteDirectUrl(connectionString: string): string {
  const protoEnd = connectionString.indexOf("://");
  if (protoEnd < 0) return connectionString;
  const protocol = connectionString.slice(0, protoEnd + 3);
  const after = connectionString.slice(protoEnd + 3);
  const slash = after.indexOf("/");
  const hostPart = slash === -1 ? after : after.slice(0, slash);
  const pathAndQuery = slash === -1 ? "" : after.slice(slash);
  const qIndex = pathAndQuery.indexOf("?");
  const path = qIndex === -1 ? pathAndQuery : pathAndQuery.slice(0, qIndex);
  const query = qIndex === -1 ? "" : pathAndQuery.slice(qIndex + 1);
  const params = new URLSearchParams(query);
  params.delete("pgbouncer");
  params.set("connection_limit", "1");
  return `${protocol}${hostPart}${path}?${params.toString()}`;
}

function firstPostgresUrl(...candidates: Array<string | undefined>): string | null {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const cleaned = stripEnvValue(candidate);
    if (/^postgres(?:ql)?:\/\//i.test(cleaned)) return cleaned;
  }
  return null;
}

function resolveDatabaseUrl(): string | null {
  const raw = firstPostgresUrl(
    process.env.DATABASE_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL,
    process.env.DIRECT_URL,
    process.env.POSTGRES_URL_NON_POOLING,
  );
  return raw ? rewriteRuntimeUrl(raw) : null;
}

function resolveDirectUrl(databaseUrl: string): string {
  const raw = firstPostgresUrl(
    process.env.DIRECT_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DATABASE_URL,
  );
  return raw ? rewriteDirectUrl(raw) : databaseUrl;
}

const PRISMA_CLIENT_REV = 2;

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaRev?: number;
  prismaPoolCircuit?: PoolCircuit;
};

/** One circuit per server instance, shared across hot reloads in development. */
function poolCircuit(): PoolCircuit {
  globalForPrisma.prismaPoolCircuit ??= new PoolCircuit();
  return globalForPrisma.prismaPoolCircuit;
}

function createClient(): PrismaClient {
  const url = resolveDatabaseUrl();
  if (!url) {
    const sample = stripEnvValue(process.env.DATABASE_URL ?? "").slice(0, 24);
    throw new Error(
      `DATABASE_URL must start with postgresql:// (got ${sample ? JSON.stringify(sample) : "empty"}).`,
    );
  }

  process.env.DATABASE_URL = url;
  process.env.DIRECT_URL = resolveDirectUrl(url);

  const base = new PrismaClient({
    datasources: { db: { url } },
    errorFormat: "minimal",
    log: [{ emit: "event", level: "error" }],
  });

  const extended = base.$extends({
    query: {
      async $allOperations({ model, operation, args, query }) {
        const finish = beginQuery(model, operation);

        const circuit = poolCircuit();

        // Fail fast while the pool is known to be exhausted, rather than joining
        // the queue. Never answered with made-up data: see pool-guard.ts.
        if (circuit.isOpen()) {
          finish?.({ shortCircuited: true });
          throw databaseUnavailableError();
        }
        try {
          const result = await query(args);
          finish?.({ rows: Array.isArray(result) ? result.length : undefined });
          return result;
        } catch (error) {
          if (!isPoolError(error)) {
            finish?.({ failed: true });
            throw error;
          }
          // Pool errors happen while acquiring a connection, before the statement
          // is sent, so repeating the query cannot apply a write twice.
          for (const delayMs of POOL_RETRY_DELAYS_MS) {
            await sleep(delayMs);
            try {
              const result = await query(args);
              circuit.close();
              finish?.({ rows: Array.isArray(result) ? result.length : undefined });
              return result;
            } catch (retryError) {
              if (!isPoolError(retryError)) {
                finish?.({ failed: true });
                throw retryError;
              }
            }
          }
          circuit.trip();
          finish?.({ failed: true });
          reportPoolDegraded();
          throw databaseUnavailableError();
        }
      },
    },
  });

  return extended as unknown as PrismaClient;
}

function getClient(): PrismaClient {
  if (globalForPrisma.prismaRev !== PRISMA_CLIENT_REV) {
    void globalForPrisma.prisma?.$disconnect();
    globalForPrisma.prisma = undefined;
    globalForPrisma.prismaRev = PRISMA_CLIENT_REV;
  }
  if (globalForPrisma.prisma) return globalForPrisma.prisma;
  const client = createClient();
  globalForPrisma.prisma = client;
  return client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

if (isDev) {
  getClient();
}
