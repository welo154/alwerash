"use client";

import { useEffect, useState } from "react";
import Link from "@/components/navigation/SiteLink";
import { useSession } from "next-auth/react";
import { LibrarySearchForm } from "./LibrarySearchForm";
import { MobileSiteNavActions } from "@/components/layout/MobileSiteNavBar";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { pangeaFontFamily } from "@/lib/fonts/pangea";

const navLinkClass =
  "absolute top-[64px] whitespace-nowrap text-[18px] font-normal leading-normal text-black hover:opacity-80";

function CompactLibraryHeader() {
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
      aria-label="Library header"
    >
      <div className="relative mx-auto h-[87px] w-full max-w-[393px] min-[744px]:h-[128px] min-[744px]:max-w-[744px]">
        <Link href="/library" className="absolute inset-y-0 left-0 w-[180px]" aria-label="Library">
          <img
            src="/brand/alwerash-logo-hero.png"
            alt="alwerash."
            width={108}
            height={47.5}
            className="absolute top-[8.84px] left-[15.14px] h-[47.52px] w-[107.96px] max-w-none min-[744px]:top-[10.27px] min-[744px]:left-[24.64px] min-[744px]:h-[64.8px] min-[744px]:w-[147.3px]"
          />
          <span
            className={`absolute leading-[1.2] font-normal whitespace-nowrap text-black ${
              arabic
                ? "top-[41.5px] left-[21px] text-[28px] min-[744px]:top-[56.5px] min-[744px]:left-[32px] min-[744px]:text-[37px]"
                : "top-[45px] left-[21.5px] text-[24px] min-[744px]:top-[59.3px] min-[744px]:left-[32px] min-[744px]:text-[35px]"
            }`}
          >
            {arabic ? (isTablet ? "المكتبـــــة" : "المكتبــــة") : "LIBRARY"}
          </span>
        </Link>
        <div className="absolute inset-x-0 top-[20px] h-[47px] min-[744px]:top-[28px] min-[744px]:h-[66px]">
          {isTablet ? (
            <MobileSiteNavActions variant="tablet" tabletSearch="site" largeIcons />
          ) : (
            <MobileSiteNavActions outlinedSearch largeIcons />
          )}
        </div>
      </div>
    </header>
  );
}

function DesktopLibraryHeader() {
  const { data: session } = useSession();
  const arabic = useArabicLayout();
  const homeHref = session?.user ? "/home" : "/";

  return (
    <header
      className="pointer-events-none relative z-50 hidden h-[150px] w-full lg:block [&>*]:pointer-events-auto"
      style={{ fontFamily: pangeaFontFamily }}
      aria-label="Library header"
    >
      <nav aria-label="Library navigation">
        <Link href={homeHref} className={`${navLinkClass} left-[226px]`}>
          {arabic ? "الرئيسية" : "Home"}
        </Link>
        <Link
          href="/library/categories"
          className={`${navLinkClass} ${arabic ? "left-[337px] w-[70px]" : "left-[314px] w-[111px]"} h-[23px]`}
        >
          {arabic ? "الفئات" : "Categories"}
          <img
            src="/events/icon-nav-chevron.svg"
            alt=""
            width={18.5}
            height={9.5}
            className={`absolute top-[9.1px] ${arabic ? "left-[50.2px]" : "left-[92.2px]"}`}
          />
        </Link>
        <Link href="/events" className={`${navLinkClass} left-[464px]`}>
          {arabic ? "الفعاليات" : "Events"}
        </Link>
      </nav>

      <Link
        href="/library"
        aria-label="Go to library home"
        className="absolute top-[5px] left-[596px] h-[96.7px] w-[220px]"
      >
        <img
          src="/brand/alwerash-logo-hero.png"
          alt="alwerash."
          width={220}
          height={96.7}
          className="h-full w-full max-w-none"
        />
      </Link>
      <p
        className={`absolute top-[75.87px] leading-[1.2] font-normal whitespace-nowrap text-black ${
          arabic ? "left-[608px] w-[186px] text-right text-[52px]" : "left-[611px] text-[48px]"
        }`}
      >
        {arabic ? "المكتبـــــة" : "LIBRARY"}
      </p>

      <LibrarySearchForm className="absolute top-[58.4px] left-[875px]" />
    </header>
  );
}

export function LibraryHeader() {
  return (
    <>
      <CompactLibraryHeader />
      <DesktopLibraryHeader />
    </>
  );
}
