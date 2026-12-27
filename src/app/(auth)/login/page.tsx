import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { AuthLoginPanel } from "@/components/auth/AuthLoginPanel";

export const metadata = pageMetadata({
  title: "Log In",
  description:
    "Log in to Alwerash to continue your design courses.",
  path: "/login",
});

export default function LoginPage() {
  return (
    <AuthPageShell
      mobileLayout="login"
      panel={
        <Suspense fallback={null}>
          <AuthLoginPanel />
        </Suspense>
      }
    />
  );
}
