"use client";

import type { ReactNode } from "react";
import { libraryCardTitle } from "@/components/library/library-card-copy";
import { ItemMeta, SaveHeart } from "@/components/library/home/LibraryHomeParts";
import { pangeaFontFamily } from "@/lib/fonts/pangea";
import { LibraryFilterPills, LibrarySidebar, LibrarySortPill, type Box } from "./LibraryCategoryChrome";
import type { GridSlot } from "./library-grid-layout";
import type { LibraryCategoryId, LibrarySortId } from "./library-nav-data";

/** Title/price block and save heart under each card. */
export type MetaLook = {
  heart: { w: number; h: number };
  titleWidth: number;
  fontSize?: number;
  priceColor?: string;
};

export function SlotMeta({ slot, title, arabic, look }: { slot: GridSlot; title: string; arabic: boolean; look: MetaLook }) {
  return (
    <>
      <ItemMeta
        title={title}
        arabic={arabic}
        width={look.titleWidth}
        fontSize={look.fontSize}
        priceColor={look.priceColor}
        style={{ left: slot.title.x, top: slot.title.y }}
      />
      <SaveHeart
        width={look.heart.w}
        height={look.heart.h}
        label={arabic ? `حفظ ${libraryCardTitle(true, title)}` : `Save ${title}`}
        style={{ left: slot.heart.x, top: slot.heart.y }}
      />
    </>
  );
}

/** Page heading; `inset` is measured from the left in English and from the right in Arabic. */
export type CategoryTitle = { text: string; top: number; inset: number };

type ShellProps = {
  arabic: boolean;
  active: LibraryCategoryId;
  sort: LibrarySortId;
  onSort: (value: LibrarySortId) => void;
  title: CategoryTitle;
  height: number;
  children: ReactNode;
};

const FULL_BLEED = "absolute left-1/2 w-screen -translate-x-1/2";

function Title({ arabic, title, fontSize }: { arabic: boolean; title: CategoryTitle; fontSize: number }) {
  return (
    <h1
      dir={arabic ? "rtl" : "ltr"}
      className="absolute leading-[1.2] font-normal whitespace-nowrap"
      style={{ top: title.top, fontSize, ...(arabic ? { right: title.inset } : { left: title.inset }) }}
    >
      {title.text}
    </h1>
  );
}

export function DesktopCategoryShell({
  arabic,
  active,
  sort,
  onSort,
  title,
  height,
  sortBox,
  sortChevron,
  children,
}: ShellProps & { sortBox: Box; sortChevron: Box }) {
  return (
    <div className="relative mx-auto hidden w-full max-w-[1440px] lg:block" style={{ height }}>
      <LibrarySidebar arabic={arabic} active={active} />
      <Title arabic={arabic} title={title} fontSize={36} />
      <LibrarySortPill
        arabic={arabic}
        value={sort}
        onChange={onSort}
        fontSize={16}
        radius={arabic ? 25 : 23}
        box={sortBox}
        chevron={sortChevron}
      />
      {children}
    </div>
  );
}

export function TabletCategoryShell({ arabic, active, sort, onSort, title, height, children }: ShellProps) {
  const pillY = arabic ? 1.63 : 6.64;
  const chevron = (x: number) => ({ x, y: 13.84, w: 16.96, h: 7.95 });
  return (
    <div className="relative mx-auto hidden w-full max-w-[744px] min-[744px]:block lg:hidden" style={{ height }}>
      <LibraryFilterPills
        arabic={arabic}
        active={active}
        fontSize={16}
        pills={{
          courses: { box: { x: 61, y: pillY, w: 200, h: 31.8 }, chevron: chevron(arabic ? 18.01 : 163.02) },
          categories: { box: { x: 272, y: pillY, w: 200, h: 31.8 }, chevron: chevron(arabic ? 22.03 : 167.03) },
          software: { box: { x: 483, y: pillY, w: 200, h: 31.8 }, chevron: chevron(arabic ? 22.03 : 167.03) },
        }}
      />
      <Title arabic={arabic} title={title} fontSize={32} />
      <LibrarySortPill
        arabic={arabic}
        value={sort}
        onChange={onSort}
        fontSize={16}
        box={arabic ? { x: 61, y: 84.36, w: 110, h: 32.09 } : { x: 573, y: 86.42, w: 110, h: 32.09 }}
        chevron={{ x: arabic ? 15.04 : 80.98, y: 14.13, w: 17.04, h: 7.95 }}
      />
      {children}
    </div>
  );
}

export function MobileCategoryShell({ arabic, active, sort, onSort, title, height, children }: ShellProps) {
  const pillY = arabic ? 7.89 : 9.94;
  const chevron = (x: number) => ({ x, y: 12.04, w: 13.01, h: arabic ? 6.17 : 5.87 });
  return (
    <div className="relative mx-auto w-full max-w-[393px] min-[744px]:hidden" style={{ height }}>
      <LibraryFilterPills
        arabic={arabic}
        active={active}
        fontSize={14}
        pills={{
          courses: { box: { x: 30, y: pillY, w: 101, h: 26.14 }, chevron: chevron(arabic ? 10.99 : 75.99) },
          categories: { box: { x: 141, y: pillY, w: 113, h: 26.14 }, chevron: chevron(arabic ? 11.01 : 88.98) },
          software: { box: { x: 264, y: pillY, w: 100, h: 26.14 }, chevron: chevron(arabic ? 10.98 : 79.99) },
        }}
      />
      <span aria-hidden className={`${FULL_BLEED} top-[55px] h-px bg-black/[0.11]`} />
      <Title arabic={arabic} title={title} fontSize={24} />
      <LibrarySortPill
        arabic={arabic}
        value={sort}
        onChange={onSort}
        fontSize={12}
        box={arabic ? { x: 288, y: 110.09, w: 76, h: 22.03 } : { x: 30, y: 110.09, w: 91, h: 22.03 }}
        chevron={{ x: arabic ? 10.99 : 66.99, y: 8.81, w: 11, h: 4.99 }}
      />
      {children}
    </div>
  );
}

export function CategoryRoot({ children }: { children: ReactNode }) {
  return (
    <div className="w-full overflow-x-clip bg-white text-black" style={{ fontFamily: pangeaFontFamily }}>
      {children}
    </div>
  );
}
