"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookCover, ItemMeta, SaveHeart } from "@/components/library/home/LibraryHomeParts";
import { getLibraryBookById } from "@/components/library/library-books";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { pangeaFontFamily } from "@/lib/fonts/pangea";
import {
  booksCopy,
  desktopBookSlots,
  mobileBookSlots,
  tabletBookSlots,
  type BookSlot,
} from "./library-books-data";

/** Tuned so the shared footer top matches Figma page y (header + height). */
const DESKTOP_HEIGHT = { en: 1861, ar: 1849 };
const TABLET_HEIGHT = { en: 1704.5, ar: 1704.5 };
const MOBILE_HEIGHT = { en: 1861, ar: 1861 };

const NAV_HREF = {
  courses: "/course",
  categories: "/library/categories",
  software: "/tracks/design-softwares",
} as const;

function bookTitle(id: string) {
  return getLibraryBookById(id)?.title ?? "";
}

function saveLabel(arabic: boolean, title: string) {
  return arabic ? `حفظ ${title}` : `Save ${title}`;
}

function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg
      width="17"
      height="8"
      viewBox="0 0 17 8"
      fill="none"
      aria-hidden
      className={`max-w-none ${className}`}
      preserveAspectRatio="none"
    >
      <path d="M1 1L8.5 7L16 1" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PopularFilter({
  arabic,
  className,
  style,
  width = 110,
  height = 32,
  fontSize = 16,
  radius = 23,
}: {
  arabic: boolean;
  className?: string;
  style?: React.CSSProperties;
  width?: number;
  height?: number;
  fontSize?: number;
  radius?: number;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<"default" | "popular">("default");
  const ref = useRef<HTMLDivElement | null>(null);
  const label = booksCopy[arabic ? "ar" : "en"].popular;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div ref={ref} className={`absolute ${className ?? ""}`} style={style}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`relative flex items-center border border-black/25 bg-white px-[16px] ${
          arabic ? "justify-end" : "justify-between"
        }`}
        style={{ width, height, borderRadius: radius, fontSize, lineHeight: "19.6px" }}
      >
        {arabic ? <Chevron className="absolute top-1/2 left-[16px] h-[8px] w-[17px] -translate-y-1/2" /> : null}
        <span className="whitespace-nowrap">{label}</span>
        {!arabic ? <Chevron className="ml-auto h-[8px] w-[17px] shrink-0" /> : null}
      </button>
      {open ? (
        <div
          className={`absolute top-[calc(100%+8px)] z-20 min-w-[160px] rounded-[8px] border border-black/25 bg-white py-1 shadow-md ${
            arabic ? "left-0" : "right-0"
          }`}
        >
          {(
            [
              ["default", arabic ? "افتراضي" : "Default"],
              ["popular", arabic ? "الأكثر شيوعًا" : "Most popular"],
            ] as const
          ).map(([key, text]) => (
            <button
              key={key}
              type="button"
              className={`block w-full px-4 py-2 text-[16px] hover:bg-black/5 ${
                arabic ? "text-right" : "text-left"
              } ${value === key ? "font-medium" : "font-normal"}`}
              onClick={() => {
                setValue(key);
                setOpen(false);
              }}
            >
              {text}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function NavPill({
  href,
  label,
  arabic,
  width,
  height,
  fontSize,
  style,
  chevronSize = { w: 17, h: 8 },
}: {
  href: string;
  label: string;
  arabic: boolean;
  width: number;
  height: number;
  fontSize: number;
  style?: React.CSSProperties;
  chevronSize?: { w: number; h: number };
}) {
  return (
    <Link
      href={href}
      className={`absolute flex items-center border border-black/25 bg-white px-[16px] ${
        arabic ? "justify-end text-right" : "justify-between text-center"
      }`}
      style={{
        width,
        height,
        borderRadius: 23,
        fontSize,
        lineHeight: "19.6px",
        ...style,
      }}
    >
      {arabic ? (
        <span
          aria-hidden
          className="absolute top-1/2 left-[16px] -translate-y-1/2"
          style={{ width: chevronSize.w, height: chevronSize.h }}
        >
          <Chevron className="size-full" />
        </span>
      ) : null}
      <span className="whitespace-nowrap">{label}</span>
      {!arabic ? (
        <span className="ml-auto" style={{ width: chevronSize.w, height: chevronSize.h }}>
          <Chevron className="size-full" />
        </span>
      ) : null}
    </Link>
  );
}

function BookGridItem({
  slot,
  arabic,
  coverW,
  coverH,
  titleW,
  fontSize,
  heartW,
  heartH,
}: {
  slot: BookSlot;
  arabic: boolean;
  coverW: number;
  coverH: number;
  titleW: number;
  fontSize?: number;
  heartW: number;
  heartH: number;
}) {
  const title = bookTitle(slot.id);
  return (
    <>
      <Link
        href={`/library/books/${slot.id}`}
        className="absolute block"
        style={{ left: slot.x, top: slot.y }}
        aria-label={title}
      >
        <BookCover id={slot.id} width={coverW} height={coverH} alt="" />
      </Link>
      <ItemMeta
        title={title}
        arabic={arabic}
        width={titleW}
        fontSize={fontSize}
        style={{ left: slot.titleX, top: slot.titleY }}
      />
      <SaveHeart
        width={heartW}
        height={heartH}
        label={saveLabel(arabic, title)}
        style={{ left: slot.heartX, top: slot.heartY }}
      />
    </>
  );
}

function DesktopSidebar({ arabic }: { arabic: boolean }) {
  const labels = booksCopy[arabic ? "ar" : "en"].sidebar;
  // EN: x70, first heading main-y 43 (Figma 193). Lines at Figma 241/292/344 → main 91/142/194
  // AR: text at x1230 right-aligned in 266 band starting 1083; lines at Figma 272/338/404 → main 122/188/254
  if (arabic) {
    return (
      <nav aria-label="أقسام المكتبة" className="absolute top-[57px] right-[70px] w-[266px] text-right">
        {labels.map((label, index) => (
          <div key={label}>
            <p className="m-0 text-[32px] leading-[2] font-medium whitespace-nowrap">{label}</p>
            {index < labels.length - 1 ? (
              <div aria-hidden className="mt-0 h-0 w-full border-t border-black/25" style={{ marginTop: 0 }} />
            ) : null}
          </div>
        ))}
        {/* Exact Figma underlines at main y 122 / 188 / 254 relative to page — place absolutely */}
        <div aria-hidden className="pointer-events-none absolute top-[65px] right-0 h-0 w-[266px] border-t border-black/25" />
        <div aria-hidden className="pointer-events-none absolute top-[131px] right-0 h-0 w-[266px] border-t border-black/25" />
        <div aria-hidden className="pointer-events-none absolute top-[197px] right-0 h-0 w-[266px] border-t border-black/25" />
      </nav>
    );
  }

  return (
    <nav aria-label="Library sections" className="absolute top-[43px] left-[70px] w-[266px]">
      {labels.map((label) => (
        <p key={label} className="m-0 text-[24px] leading-[2] font-medium whitespace-nowrap uppercase">
          {label}
        </p>
      ))}
      <div aria-hidden className="pointer-events-none absolute top-[48px] left-0 h-0 w-[266px] border-t border-black/25" />
      <div aria-hidden className="pointer-events-none absolute top-[99px] left-0 h-0 w-[266px] border-t border-black/25" />
      <div aria-hidden className="pointer-events-none absolute top-[151px] left-0 h-0 w-[266px] border-t border-black/25" />
    </nav>
  );
}

function DesktopBooks({ arabic }: { arabic: boolean }) {
  const locale = arabic ? "ar" : "en";
  const copy = booksCopy[locale];
  const slots = desktopBookSlots[locale];

  return (
    <div className="relative mx-auto hidden w-full max-w-[1440px] lg:block" style={{ height: DESKTOP_HEIGHT[locale] }}>
      <DesktopSidebar arabic={arabic} />

      {arabic ? (
        <h1 dir="rtl" className="absolute top-[26px] right-[409px] text-[36px] leading-[1.2] font-normal whitespace-nowrap">
          {copy.title}
        </h1>
      ) : (
        <h1 className="absolute top-[21px] left-[424px] text-[36px] leading-[1.2] font-normal whitespace-nowrap">
          {copy.title}
        </h1>
      )}

      <PopularFilter
        arabic={arabic}
        style={arabic ? { top: 37, left: 89 } : { top: 24, left: 1244 }}
        width={110}
        height={32}
        radius={arabic ? 25 : 23}
      />

      {slots.map((slot) => (
        <BookGridItem
          key={slot.id}
          slot={slot}
          arabic={arabic}
          coverW={194}
          coverH={294.464}
          titleW={138}
          heartW={21}
          heartH={19}
        />
      ))}
    </div>
  );
}

function TabletBooks({ arabic }: { arabic: boolean }) {
  const locale = arabic ? "ar" : "en";
  const copy = booksCopy[locale];
  const slots = tabletBookSlots(arabic);

  return (
    <div
      className="relative mx-auto hidden w-full max-w-[744px] min-[744px]:block lg:hidden"
      style={{ height: TABLET_HEIGHT[locale] }}
    >
      <NavPill
        href={NAV_HREF.courses}
        label={copy.courses}
        arabic={arabic}
        width={200}
        height={32}
        fontSize={16}
        style={{ top: 6.64, left: 61 }}
      />
      <NavPill
        href={NAV_HREF.categories}
        label={copy.categories}
        arabic={arabic}
        width={200}
        height={32}
        fontSize={16}
        style={{ top: arabic ? 1.63 : 6.64, left: 272 }}
      />
      <NavPill
        href={NAV_HREF.software}
        label={copy.software}
        arabic={arabic}
        width={200}
        height={32}
        fontSize={16}
        style={{ top: arabic ? 1.63 : 6.64, left: 483 }}
      />

      {arabic ? (
        <h1 dir="rtl" className="absolute top-[78.47px] right-[128px] translate-x-full text-[32px] leading-[1.2] font-normal whitespace-nowrap">
          {copy.title}
        </h1>
      ) : (
        <h1 className="absolute top-[80.53px] left-[61px] text-[32px] leading-[1.2] font-normal whitespace-nowrap">
          {copy.title}
        </h1>
      )}

      <PopularFilter
        arabic={arabic}
        style={arabic ? { top: 84.36, left: 61 } : { top: 86.42, left: 573 }}
        width={110}
        height={32}
      />

      {slots.map((slot) => (
        <BookGridItem
          key={slot.id}
          slot={slot}
          arabic={arabic}
          coverW={172.63}
          coverH={262.03}
          titleW={arabic ? 142 : 123}
          heartW={arabic ? 21 : 18}
          heartH={arabic ? 19 : 16.2}
        />
      ))}
    </div>
  );
}

function MobileBooks({ arabic }: { arabic: boolean }) {
  const locale = arabic ? "ar" : "en";
  const copy = booksCopy[locale];
  const slots = mobileBookSlots(arabic);

  return (
    <div className="relative mx-auto w-full max-w-[393px] min-[744px]:hidden" style={{ height: MOBILE_HEIGHT[locale] }}>
      <NavPill
        href={NAV_HREF.courses}
        label={copy.courses}
        arabic={arabic}
        width={101}
        height={26}
        fontSize={14}
        chevronSize={{ w: 13, h: 6 }}
        style={{ top: arabic ? 7.89 : 9.94, left: 30 }}
      />
      <NavPill
        href={NAV_HREF.categories}
        label={copy.categories}
        arabic={arabic}
        width={113}
        height={26}
        fontSize={14}
        chevronSize={{ w: 13, h: 6 }}
        style={{ top: arabic ? 7.89 : 9.94, left: 141 }}
      />
      <NavPill
        href={NAV_HREF.software}
        label={copy.software}
        arabic={arabic}
        width={100}
        height={26}
        fontSize={14}
        chevronSize={{ w: 13, h: 6 }}
        style={{ top: arabic ? 7.89 : 9.94, left: 264 }}
      />

      <div aria-hidden className="absolute top-[55px] left-[19px] h-0 w-[356px] border-t border-black/25" />

      {arabic ? (
        <h1 dir="rtl" className="absolute top-[69.86px] right-[28px] text-[24px] leading-[1.2] font-normal whitespace-nowrap">
          {copy.titleMobile}
        </h1>
      ) : (
        <h1 className="absolute top-[69.86px] left-[30px] text-[24px] leading-[1.2] font-normal whitespace-nowrap">
          {copy.title}
        </h1>
      )}

      <PopularFilter
        arabic={arabic}
        style={arabic ? { top: 110.09, right: 29, left: "auto" } : { top: 110.09, left: 30 }}
        width={arabic ? 76 : 91}
        height={22}
        fontSize={12}
      />

      {slots.map((slot) => (
        <BookGridItem
          key={slot.id}
          slot={slot}
          arabic={arabic}
          coverW={194}
          coverH={294.464}
          titleW={138}
          fontSize={arabic ? 16 : 18}
          heartW={arabic ? 17 : 21}
          heartH={arabic ? 15 : 19}
        />
      ))}
    </div>
  );
}

export function LibraryBooksView() {
  const arabic = useArabicLayout();
  return (
    <div className="w-full bg-white text-black" style={{ fontFamily: pangeaFontFamily }}>
      <DesktopBooks arabic={arabic} />
      <TabletBooks arabic={arabic} />
      <MobileBooks arabic={arabic} />
    </div>
  );
}
