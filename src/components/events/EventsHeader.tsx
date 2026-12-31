"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "@/components/navigation/SiteLink";
import { useSession } from "next-auth/react";
import { MobileSiteNavActions } from "@/components/layout/MobileSiteNavBar";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { eventsListingCopy } from "@/components/events/events-data";
import { pangeaFontFamily } from "@/lib/fonts/pangea";

const navLinkClass =
  "whitespace-nowrap text-[18px] font-normal leading-normal text-black hover:opacity-80";

function NavChevron() {
  return (
    <img
      src="/events/icon-nav-chevron.svg"
      alt=""
      width={18.5}
      height={9.5}
      className="shrink-0"
    />
  );
}

function EventsHeaderSearch() {
  const arabic = useArabicLayout();
  const searchLabel = eventsListingCopy[arabic ? "ar" : "en"].search;
  return (
    <form action="/events" method="get" className="flex shrink-0 translate-y-[12px] items-center gap-[15px]">
      <label className="sr-only" htmlFor="events-header-search">
        {searchLabel}
      </label>
      <div className="flex h-10 w-[350px] items-center rounded-[25px] border border-black bg-white px-3">
        <input
          id="events-header-search"
          name="q"
          type="search"
          placeholder={searchLabel}
          className={`min-w-0 flex-1 border-0 bg-transparent text-[18px] leading-[19.6px] font-normal text-black outline-none placeholder:text-[#73726C] ${arabic ? "text-right" : ""}`}
          style={{ fontFamily: pangeaFontFamily }}
        />
      </div>
      <button
        type="submit"
        className="flex size-[41px] shrink-0 items-center justify-center"
        aria-label="Search"
      >
        <img src="/events/icon-search-detail.svg" alt="" width={41} height={41} />
      </button>
    </form>
  );
}

function CompactEventsHeader() {
  const arabic = useArabicLayout();
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 744px)");
    const update = () => setIsTablet(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <header
      className="relative z-30 lg:hidden"
      style={{ fontFamily: pangeaFontFamily }}
      aria-label="Events header"
    >
      <div className="relative mx-auto h-[87px] w-full max-w-[393px] min-[744px]:h-[128px] min-[744px]:max-w-[744px]">
        <Link
          href="/events"
          className="absolute top-1/2 left-[18px] flex w-max -translate-y-1/2 flex-col items-start min-[744px]:top-[26px] min-[744px]:left-[32px] min-[744px]:translate-y-0"
        >
          <span className="relative block h-[26px] w-[103px] overflow-hidden min-[744px]:hidden">
            <img
              src="/brand/alwerash-logo-hero.png"
              alt="alwerash."
              width={116}
              height={51}
              className="absolute max-w-none"
              style={{ width: 116, height: 51, left: -8, top: -12 }}
            />
          </span>
          <span className="relative hidden h-[32px] w-[127px] overflow-hidden min-[744px]:block">
            <img
              src="/brand/alwerash-logo-hero.png"
              alt="alwerash."
              width={143}
              height={63}
              className="absolute max-w-none"
              style={{ width: 143, height: 63, left: -9, top: -15 }}
            />
          </span>
          <span className="mt-[4px] w-max text-[25px] leading-none font-normal whitespace-nowrap text-black min-[744px]:mt-0 min-[744px]:text-[35px] min-[744px]:leading-[1.2]">
            {arabic ? "الفعاليـــات" : "EVENTS"}
          </span>
        </Link>
        <div className="absolute inset-x-0 top-1/2 h-[47px] -translate-y-1/2 min-[744px]:top-[28px] min-[744px]:h-[66px] min-[744px]:translate-y-0">
          {isTablet ? (
            <MobileSiteNavActions variant="tablet" tabletSearch="site" />
          ) : (
            <MobileSiteNavActions outlinedSearch />
          )}
        </div>
      </div>
    </header>
  );
}

export function EventsHeader({ variant }: { variant: "listing" | "detail" }) {
  const { data: session } = useSession();
  const arabic = useArabicLayout();
  const homeHref = session?.user ? "/home" : "/";

  const listing = variant === "listing";

  return (
    <>
    <CompactEventsHeader />
    <header
      className={
        listing
          ? "absolute inset-x-0 top-0 z-20 h-[160px] max-lg:hidden"
          : "relative z-20 max-lg:hidden"
      }
      style={{ fontFamily: pangeaFontFamily }}
      aria-label="Events header"
    >
      <div className={listing ? "relative h-full" : "flex items-center"}>
        <nav
          className={
            listing
              ? "absolute top-[78px] left-[226px] flex items-center gap-[40px]"
              : "ml-[226px] flex shrink-0 translate-y-[12px] items-center gap-[40px]"
          }
          aria-label="Events"
        >
          <Link href={homeHref} className={navLinkClass}>
            {arabic ? "الرئيسية" : "Home"}
          </Link>
          <Link
            href="/library/categories"
            className={`inline-flex items-center gap-1 ${navLinkClass}`}
          >
            {arabic ? "الفئات" : "Categories"}
            <NavChevron />
          </Link>
          <Link href="/library" className={navLinkClass}>
            {arabic ? "المكتبة" : "Library"}
          </Link>
        </nav>

        <div
          className={
            listing
              ? "absolute top-[12px] left-[624px] flex w-[220px] flex-col items-center"
              : "ml-[80px] flex min-w-0 items-center gap-[60px]"
          }
        >
          <div className="flex w-[220px] shrink-0 flex-col items-center justify-center">
            <Link href="/events" aria-label="Go to events">
              <Image
                src="/brand/alwerash-logo.png"
                alt="alwerash."
                width={220}
                height={96}
                className="h-[96px] w-[220px] object-contain"
                unoptimized
                priority
              />
            </Link>
            <p className="-mt-6 w-full text-center text-[48px] leading-[120%] font-normal text-black">
              {arabic ? "الفعاليـــات" : "EVENTS"}
            </p>
          </div>
          {variant === "detail" ? <EventsHeaderSearch /> : null}
        </div>

        {listing ? (
          <div className="absolute top-[72px] right-[78px] flex items-center gap-[18px]">
            <img src="/events/icon-bell.svg" alt="" width={19.6} height={17.6} />
            <img src="/events/icon-header-heart.svg" alt="" width={19.7} height={21.7} />
            <Link
              href="/profile"
              aria-label="Account"
              className="relative grid size-[40.3px] place-items-center"
            >
              <img
                src="/events/icon-avatar-ring.svg"
                alt=""
                width={40.3}
                height={40.3}
                className="col-start-1 row-start-1"
              />
              <span className="col-start-1 row-start-1 text-[18px] leading-none font-semibold">
                AS
              </span>
            </Link>
          </div>
        ) : null}
      </div>
    </header>
    </>
  );
}
