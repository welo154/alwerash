import { redirect } from "next/navigation";
import { safeInternalPath } from "@/lib/safe-internal-path";
import { readLiveSession } from "@/server/auth/live-session";

function withToast(path: string): string {
  return path.includes("?") ? `${path}&toast=Signed+in` : `${path}?toast=Signed+in`;
}

export default async function AuthContinuePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const live = await readLiveSession();
  if (live.state === "revoked") redirect("/login?error=device_revoked");
  if (live.state !== "active") redirect("/login");
  const session = live.session;

  // `startsWith("/")` alone accepts `//evil.example`, which browsers treat as
  // another site, so the destination goes through the shared same-origin check.
  const next = safeInternalPath((await searchParams).next);
  if (next) {
    redirect(withToast(next));
  }

  const roles = (session.user as { roles?: string[] }).roles ?? [];
  if (roles.includes("ADMIN")) {
    redirect(withToast("/admin/content/tracks"));
  }
  if (roles.includes("MENTOR")) {
    redirect(withToast("/mentor"));
  }
  if (roles.includes("INSTRUCTOR")) {
    redirect(withToast("/instructor"));
  }

  redirect(withToast("/home"));
}
