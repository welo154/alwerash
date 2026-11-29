/**
 * Check if a user has active subscription/entitlement to access courses.
 * User must have active Subscription (currentPeriodEnd > now) or
 * active Entitlement (status ACTIVE, expiresAt > now or null).
 */
import { prisma } from "@/server/db/prisma";

/**
 * One round trip. This runs on every paid lesson request, playback token, and
 * progress save, and production gives each server instance a single database
 * connection, so two parallel queries would simply run one after the other.
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  const now = new Date();
  const rows = await prisma.$queryRaw<{ active: boolean }[]>`
    SELECT (
      EXISTS (
        SELECT 1 FROM "entitlements"
        WHERE "user_id" = ${userId}
          AND "product" = 'ALL_ACCESS'
          AND "status" = 'ACTIVE'
          AND ("expires_at" IS NULL OR "expires_at" > ${now}::timestamp)
      )
      OR EXISTS (
        SELECT 1 FROM "subscriptions"
        WHERE "user_id" = ${userId}
          AND "status" = 'ACTIVE'
          AND "current_period_end" > ${now}::timestamp
      )
    ) AS active`;
  return rows[0]?.active === true;
}
