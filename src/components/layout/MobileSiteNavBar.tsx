"use client";
// @refresh reset

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "@/components/navigation/SiteLink";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { SearchBar } from "./SearchBar";

const SEARCH_BAR_TOP = 3.8;
const SEARCH_BAR_HEIGHT = 38;
const SEARCH_ICON_SIZE = 23;
const MENU_ICON_HEIGHT = 19;
const MOBILE_LOGO = { width: 160, height: 47 } as const;
const TABLET_LOGO = { width: 135 * 1.6, height: 41 * 1.6 } as const;
const TABLET_NAV_WIDTH = 732;
const TABLET_LOGO_TOP = 3;
const MOBILE_SHELL_WIDTH = 382;
const TABLET_SEARCH_ICON = 26;
/** 31px from the page top; header itself is 7px from the page. */
const TABLET_SEARCH_TOP = 31 - 7;
const TABLET_SEARCH_RIGHT = 74;
const TABLET_SEARCH_OPEN_RIGHT = 28;
const TABLET_SEARCH_BAR_HOME = { width: 491, height: 66 } as const;
const TABLET_SEARCH_BAR_SITE = { width: 491, height: 66 } as const;
const TABLET_SEARCH_BAR_GAP = 10;
const TABLET_MENU_GAP = 21;
const TABLET_MENU = { width: 31, height: 21 } as const;
const TABLET_MENU_RIGHT = TABLET_SEARCH_RIGHT - TABLET_MENU_GAP - TABLET_MENU.width;
/** Library Figma: bigger icons with a 2px stroke, sitting a little further from the edge. */
const LARGE_ICONS = {
  mobile: { search: 25, searchRight: 62, menu: { width: 30, height: 21 }, menuRight: 15 },
  tablet: { search: 28, searchRight: 85, searchTop: 22.6, menu: { width: 33, height: 23 }, menuRight: 33 },
} as const;

export function MobileSiteNavLogo({
  homeHref = "/",
  variant = "mobile",
}: {
  homeHref?: string;
  variant?: "mobile" | "tablet";
}) {
  const isTablet = variant === "tablet";
  const size = isTablet ? TABLET_LOGO : MOBILE_LOGO;

  return (
    <Link
      href={homeHref}
      className={
        isTablet
          ? "absolute left-[7px] top-[3px] z-40 block"
          : "absolute top-[-2px] left-[-16px] z-40 block max-[385px]:left-[-22px]"
      }
      style={{
        width: size.width,
        height: size.height,
        aspectRatio: "99 / 29",
      }}
      aria-label="Go to home"
    >
      <Image
        src="/brand/alwerash-logo-hero.png"
        alt="Alwerash"
        width={size.width}
        height={size.height}
        className={`block h-full w-full max-w-none object-contain ${
          isTablet ? "object-left" : ""
        }`}
        style={{ aspectRatio: "99 / 29" }}
        unoptimized
        priority
      />
    </Link>
  );
}

export function MobileSiteNavActions({
  outlinedSearch = false,
  variant = "mobile",
  tabletSearch = "home",
  largeIcons = false,
}: {
  outlinedSearch?: boolean;
  variant?: "mobile" | "tablet";
  tabletSearch?: "home" | "site";
  largeIcons?: boolean;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shellWidth, setShellWidth] = useState<number | null>(null);
  /** Keep the field clipped until the width tween finishes so open matches close. */
  const [searchClipDone, setSearchClipDone] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const shell = actionsRef.current?.parentElement;
    if (!shell || variant === "tablet") return;
    const measure = () => setShellWidth(shell.offsetWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(shell);
    return () => observer.disconnect();
  }, [variant]);

  useEffect(() => {
    if (!searchOpen) {
      setSearchClipDone(false);
      return;
    }
    const id = window.setTimeout(() => setSearchClipDone(true), 300);
    return () => window.clearTimeout(id);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSearchOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [searchOpen]);

  const isTablet = variant === "tablet";
  const large = largeIcons ? LARGE_ICONS[isTablet ? "tablet" : "mobile"] : null;
  const tabletBar = tabletSearch === "site" ? TABLET_SEARCH_BAR_SITE : TABLET_SEARCH_BAR_HOME;
  const searchIconSize = large?.search ?? (isTablet ? TABLET_SEARCH_ICON : SEARCH_ICON_SIZE);
  const searchIconClosedRight = large?.searchRight ?? (isTablet ? TABLET_SEARCH_RIGHT : 58);
  const menuSize = large?.menu ?? (isTablet ? TABLET_MENU : { width: 28, height: MENU_ICON_HEIGHT });
  const menuRight = large?.menuRight ?? (isTablet ? TABLET_MENU_RIGHT : 11);
  const tabletSearchTop = largeIcons ? LARGE_ICONS.tablet.searchTop : TABLET_SEARCH_TOP;
  const searchIconOpenRight = isTablet
    ? TABLET_SEARCH_OPEN_RIGHT
    : outlinedSearch
      ? "calc(22px - (100vw - 382px) / 2)"
      : 17;
  const searchIconRight = searchOpen ? searchIconOpenRight : searchIconClosedRight;
  const tabletBarRight = TABLET_SEARCH_OPEN_RIGHT + searchIconSize + TABLET_SEARCH_BAR_GAP;
  const searchBarRight = searchOpen
    ? isTablet
      ? tabletBarRight
      : outlinedSearch
        ? "calc(22px - (100vw - 382px) / 2 + 41px)"
        : 17 + searchIconSize + 4
    : searchIconClosedRight + searchIconSize + 4;
  const baseSearchBarWidth = isTablet ? tabletBar.width : outlinedSearch ? 192 : 206;
  const headerIsCompressed = !isTablet && shellWidth != null && shellWidth < MOBILE_SHELL_WIDTH - 0.5;
  const searchBarRightInset = 17 + SEARCH_ICON_SIZE + 4;
  const logoRight =
    headerIsCompressed && typeof window !== "undefined"
      ? (shellWidth - window.innerWidth) / 2 + MOBILE_LOGO.width
      : null;
  const clearOfLogo =
    logoRight == null || shellWidth == null
      ? baseSearchBarWidth
      : shellWidth - logoRight - searchBarRightInset - 8;
  const searchBarWidth = headerIsCompressed
    ? Math.min(baseSearchBarWidth, shellWidth * 0.5, Math.max(0, clearOfLogo))
    : baseSearchBarWidth;
  const searchBarHeight = isTablet ? tabletBar.height : SEARCH_BAR_HEIGHT;
  const searchBarTop = isTablet
    ? tabletSearchTop + (searchIconSize - tabletBar.height) / 2 - 1
    : SEARCH_BAR_TOP;
  const searchIconTop = isTablet
    ? tabletSearchTop
    : SEARCH_BAR_TOP + (SEARCH_BAR_HEIGHT - searchIconSize) / 2;
  const menuIconTop = isTablet
    ? tabletSearchTop + (searchIconSize - menuSize.height) / 2
    : SEARCH_BAR_TOP + (SEARCH_BAR_HEIGHT - menuSize.height) / 2;

  return (
    <div ref={actionsRef} className="pointer-events-none absolute inset-0 z-[80] overflow-visible">
      <div
        className={`absolute z-[90] ${
          isTablet && searchOpen && searchClipDone ? "overflow-visible" : "overflow-hidden"
        }`}
        style={{
          top: searchBarTop,
          right: searchBarRight,
          width: searchOpen ? searchBarWidth : 0,
          height: searchBarHeight,
          minWidth: 0,
          pointerEvents: searchOpen ? "auto" : "none",
          transition: "width 300ms ease-out, right 300ms ease-out",
        }}
      >
        <div
          className="absolute top-0 right-0"
          style={{ width: searchBarWidth, height: searchBarHeight }}
        >
          <SearchBar
            variant="mobileHeader"
            layout={isTablet ? "tablet" : "mobile"}
            tabletSearch={tabletSearch}
            autoFocus={searchOpen}
            expanded={searchOpen}
            outlined={outlinedSearch}
            barWidth={searchBarWidth}
          />
        </div>
      </div>
      <button
        type="button"
        aria-label={searchOpen ? "Close search" : "Search"}
        aria-expanded={searchOpen}
        onClick={() => setSearchOpen((open) => !open)}
        className="pointer-events-auto absolute z-[100] flex items-center justify-center"
        style={{
          top: searchIconTop,
          right: searchIconRight,
          width: searchIconSize,
          height: searchIconSize,
          transition: "right 300ms ease-out",
        }}
      >
        {large ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={searchIconSize}
            height={searchIconSize}
            viewBox={isTablet ? "0 0 28 28" : "0 0 25 25"}
            fill="none"
            aria-hidden
          >
            <path
              d={
                isTablet
                  ? "M27 27L20.7167 20.7167M24.1111 12.5556C24.1111 18.9375 18.9375 24.1111 12.5556 24.1111C6.1736 24.1111 1 18.9375 1 12.5556C1 6.1736 6.1736 1 12.5556 1C18.9375 1 24.1111 6.1736 24.1111 12.5556Z"
                  : "M24 24L18.4417 18.4417M21.4444 11.2222C21.4444 16.8678 16.8678 21.4444 11.2222 21.4444C5.57664 21.4444 1 16.8678 1 11.2222C1 5.57664 5.57664 1 11.2222 1C16.8678 1 21.4444 5.57664 21.4444 11.2222Z"
              }
              stroke="#1E1E1E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={searchIconSize}
            height={searchIconSize}
            viewBox="0 0 21 21"
            fill="none"
            aria-hidden
          >
            <path
              d="M19.75 19.75L15.1583 15.1583M17.6389 9.19444C17.6389 13.8582 13.8582 17.6389 9.19444 17.6389C4.53071 17.6389 0.75 13.8582 0.75 9.19444C0.75 4.53071 4.53071 0.75 9.19444 0.75C13.8582 0.75 17.6389 4.53071 17.6389 9.19444Z"
              stroke="#1E1E1E"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="mobile-nav-drawer"
        aria-hidden={searchOpen}
        tabIndex={searchOpen ? -1 : undefined}
        onClick={() => {
          setSearchOpen(false);
          setMenuOpen(true);
        }}
        className="pointer-events-auto absolute z-[100] flex items-center justify-center"
        style={{
          top: menuIconTop,
          right: menuRight,
          width: menuSize.width,
          height: menuSize.height,
          visibility: searchOpen ? "hidden" : "visible",
          pointerEvents: searchOpen ? "none" : "auto",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={menuSize.width}
          height={menuSize.height}
          viewBox={large ? `0 0 ${menuSize.width} ${menuSize.height}` : "0 0 25 17"}
          fill="none"
          aria-hidden
        >
          <path
            d={
              large
                ? isTablet
                  ? "M32 8H1M32 1H1M32 15H1M32 22H1"
                  : "M29 7.33333H1M29 1H1M29 13.6667H1M29 20H1"
                : "M23.75 5.75H0.75M23.75 0.75H0.75M23.75 10.75H0.75M23.75 15.75H0.75"
            }
            stroke="var(--Black, #000)"
            strokeWidth={large || isTablet ? 2 : 1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <MobileNavDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}

/** Guest landing hero + inner pages — logo left, search + menu right (no green shell). */
export function MobileSiteNavBar({
  homeHref = "/",
  className,
  tabletSearch = "site",
}: {
  homeHref?: string;
  className?: string;
  tabletSearch?: "home" | "site";
}) {
  return (
    <div className={`relative w-full ${className ?? ""}`}>
      <div
        className="relative mx-auto min-[744px]:hidden"
        style={{ width: MOBILE_SHELL_WIDTH, maxWidth: "99%", height: MOBILE_LOGO.height }}
      >
        <MobileSiteNavLogo homeHref={homeHref} />
        <MobileSiteNavActions outlinedSearch />
      </div>
      <div
        className="relative mx-auto hidden min-[744px]:block"
        style={{
          width: TABLET_NAV_WIDTH,
          height: TABLET_LOGO_TOP + TABLET_LOGO.height,
        }}
      >
        <MobileSiteNavLogo homeHref={homeHref} variant="tablet" />
        <MobileSiteNavActions variant="tablet" tabletSearch={tabletSearch} />
      </div>
    </div>
  );
}
