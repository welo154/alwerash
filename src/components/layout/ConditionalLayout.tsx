"use client";

import { usePathname } from "next/navigation";
import { SiteLayout } from "./SiteLayout";
import { AdminLayout } from "./AdminLayout";
import { ConditionalSiteFooter } from "./ConditionalSiteFooter";
import { EventsHeader } from "@/components/events/EventsHeader";
import { SiteIntro } from "@/components/intro/SiteIntro";
import { LibraryHeader } from "@/components/library/LibraryHeader";

function isStandaloneRoute(pathname: string) {
  return (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/register/") ||
    pathname === "/verify-email" ||
    pathname === "/subscription"
  );
}

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const isAdmin = pathname.startsWith("/admin");
  /** Guest marketing home — HeroSection includes its own green nav shell. */
  const isGuestLanding = pathname === "/";
  const isStandalone = isStandaloneRoute(pathname);
  /** Library has its own dedicated header — skip the global SiteHeader. */
  const isLibrary = pathname === "/library" || pathname.startsWith("/library/");
  /** Events uses the Figma events header. The shared site footer stays. */
  const isEvents = pathname === "/events" || pathname.startsWith("/events/");

  if (isAdmin) {
    return <AdminLayout>{children}</AdminLayout>;
  }

  if (isStandalone) {
    const lockViewport = pathname === "/login" || pathname === "/register";
    return (
      <div
        className={
          lockViewport
            ? "flex min-h-dvh min-w-0 flex-col overflow-x-hidden overflow-y-auto bg-white lg:h-dvh lg:max-h-dvh lg:overflow-hidden"
            : "flex min-h-screen min-w-0 flex-col bg-white"
        }
      >
        <main
          className={
            lockViewport
              ? "mx-auto min-h-0 w-full min-w-0 max-w-[1600px] lg:h-full lg:overflow-hidden"
              : "mx-auto w-full max-w-[1440px] min-w-0 flex-1"
          }
        >
          {children}
        </main>
      </div>
    );
  }

  if (isGuestLanding) {
    return (
      <div className="flex min-h-screen min-w-0 flex-col overflow-x-clip bg-white">
        <SiteIntro />
        <main className="mx-auto w-full max-w-[1440px] min-w-0 flex-1">{children}</main>
        <ConditionalSiteFooter />
      </div>
    );
  }

  if (isLibrary) {
    return (
      <div className="flex min-h-screen min-w-0 flex-col overflow-x-clip bg-white">
        <div className="w-full min-w-0">
          <div className="mx-auto w-full max-w-[1440px] min-w-0">
            <LibraryHeader />
          </div>
        </div>
        <main className="w-full min-w-0 flex-1">{children}</main>
        <ConditionalSiteFooter />
      </div>
    );
  }

  if (isEvents) {
    return (
      <div className="flex min-h-screen min-w-0 flex-col overflow-x-clip bg-white">
        <div className="relative mx-auto w-full min-w-0 max-w-[1440px] flex-1">
          <EventsHeader variant={pathname === "/events" ? "listing" : "detail"} />
          <main className="w-full min-w-0">{children}</main>
        </div>
        <ConditionalSiteFooter />
      </div>
    );
  }

  return <SiteLayout>{children}</SiteLayout>;
}
