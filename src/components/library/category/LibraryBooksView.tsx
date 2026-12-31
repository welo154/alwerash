"use client";

import Link from "@/components/navigation/SiteLink";
import { useMemo, useState } from "react";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { libraryCardTitle } from "@/components/library/library-card-copy";
import { getLibraryBookById, type LibraryBook } from "@/components/library/library-books";
import { BookCover } from "@/components/library/home/LibraryHomeParts";
import {
  CategoryRoot,
  DesktopCategoryShell,
  MobileCategoryShell,
  SlotMeta,
  TabletCategoryShell,
  type MetaLook,
} from "./LibraryCategoryShell";
import {
  BOOKS_GRID_DESKTOP,
  BOOKS_GRID_MOBILE,
  BOOKS_GRID_TABLET,
  BOOKS_ORDER_DESKTOP,
  BOOKS_ORDER_MOBILE,
  BOOKS_ORDER_TABLET,
  gridHeight,
  gridSlot,
  type GridSpec,
} from "./library-grid-layout";
import type { LibrarySortId } from "./library-nav-data";

const DESIGNED_HEIGHT = {
  desktop: { en: 1861, ar: 1849 },
  tablet: { en: 1705, ar: 1704 },
  mobile: { en: 1861, ar: 1861 },
};

function sortBooks(order: readonly string[], sort: LibrarySortId, arabic: boolean): LibraryBook[] {
  const books = order.map((id) => getLibraryBookById(id)).filter((book): book is LibraryBook => Boolean(book));
  if (sort === "newest") return [...books].sort((a, b) => (b.publishedYear ?? 0) - (a.publishedYear ?? 0));
  if (sort === "az") {
    return [...books].sort((a, b) =>
      libraryCardTitle(arabic, a.title).localeCompare(libraryCardTitle(arabic, b.title), arabic ? "ar" : "en"),
    );
  }
  return books;
}

type BookLook = MetaLook & { cover: { w: number; h: number } };

function BookGrid({ books, spec, arabic, look }: { books: LibraryBook[]; spec: GridSpec; arabic: boolean; look: BookLook }) {
  return (
    <>
      {books.map((book, index) => {
        const slot = gridSlot(spec, index);
        return (
          <div key={book.id}>
            <Link
              href={`/library/books/${book.id}`}
              aria-label={libraryCardTitle(arabic, book.title)}
              className="absolute block"
              style={{ left: slot.cover.x, top: slot.cover.y }}
            >
              <BookCover id={book.id} width={look.cover.w} height={look.cover.h} alt="" />
            </Link>
            <SlotMeta slot={slot} title={book.title} arabic={arabic} look={look} />
          </div>
        );
      })}
    </>
  );
}

type ViewProps = { arabic: boolean; sort: LibrarySortId; onSort: (value: LibrarySortId) => void };

function DesktopBooks({ arabic, sort, onSort }: ViewProps) {
  const locale = arabic ? "ar" : "en";
  const spec = BOOKS_GRID_DESKTOP[locale];
  const books = useMemo(() => sortBooks(BOOKS_ORDER_DESKTOP, sort, arabic), [sort, arabic]);
  return (
    <DesktopCategoryShell
      arabic={arabic}
      active="books"
      sort={sort}
      onSort={onSort}
      height={gridHeight(spec, books.length, DESIGNED_HEIGHT.desktop[locale])}
      title={arabic ? { text: "الكتب", top: 26.13, inset: 409 } : { text: "BOOKS", top: 21, inset: 423.94 }}
      sortBox={arabic ? { x: 88.95, y: 36.96, w: 110, h: 31.92 } : { x: 1243.55, y: 24.14, w: 110, h: 31.92 }}
      sortChevron={arabic ? { x: 17.03, y: 13.96, w: 17, h: 8 } : { x: 79.52, y: 14.25, w: 17, h: 8 }}
    >
      <BookGrid
        books={books}
        spec={spec}
        arabic={arabic}
        look={{ cover: { w: 194, h: 294.464 }, heart: { w: 21.02, h: 18.81 }, titleWidth: arabic ? 144 : 138 }}
      />
    </DesktopCategoryShell>
  );
}

function TabletBooks({ arabic, sort, onSort }: ViewProps) {
  const locale = arabic ? "ar" : "en";
  const spec = BOOKS_GRID_TABLET[locale];
  const books = useMemo(() => sortBooks(BOOKS_ORDER_TABLET, sort, arabic), [sort, arabic]);
  return (
    <TabletCategoryShell
      arabic={arabic}
      active="books"
      sort={sort}
      onSort={onSort}
      height={gridHeight(spec, books.length, DESIGNED_HEIGHT.tablet[locale])}
      title={arabic ? { text: "الكتب", top: 78.47, inset: 61 } : { text: "BOOKS", top: 80.53, inset: 61 }}
    >
      <BookGrid
        books={books}
        spec={spec}
        arabic={arabic}
        look={
          arabic
            ? { cover: { w: 172.63, h: 262.03 }, heart: { w: 20.98, h: 18.84 }, titleWidth: 142, priceColor: "#00000099" }
            : { cover: { w: 172.63, h: 262.03 }, heart: { w: 18, h: 16.19 }, titleWidth: 122 }
        }
      />
    </TabletCategoryShell>
  );
}

function MobileBooks({ arabic, sort, onSort }: ViewProps) {
  const locale = arabic ? "ar" : "en";
  const spec = BOOKS_GRID_MOBILE[locale];
  const books = useMemo(() => sortBooks(BOOKS_ORDER_MOBILE, sort, arabic), [sort, arabic]);
  return (
    <MobileCategoryShell
      arabic={arabic}
      active="books"
      sort={sort}
      onSort={onSort}
      height={gridHeight(spec, books.length, DESIGNED_HEIGHT.mobile[locale])}
      title={arabic ? { text: "كتب", top: 71.36, inset: 28 } : { text: "BOOKS", top: 71.86, inset: 30 }}
    >
      <BookGrid
        books={books}
        spec={spec}
        arabic={arabic}
        look={
          arabic
            ? { cover: { w: 194, h: 294.464 }, heart: { w: 17.02, h: 14.98 }, titleWidth: 138, fontSize: 16, priceColor: "#787878" }
            : { cover: { w: 194, h: 294.464 }, heart: { w: 21.03, h: 18.8 }, titleWidth: 138.02 }
        }
      />
    </MobileCategoryShell>
  );
}

export function LibraryBooksView() {
  const arabic = useArabicLayout();
  const [sort, setSort] = useState<LibrarySortId>("popular");
  return (
    <CategoryRoot>
      <DesktopBooks arabic={arabic} sort={sort} onSort={setSort} />
      <TabletBooks arabic={arabic} sort={sort} onSort={setSort} />
      <MobileBooks arabic={arabic} sort={sort} onSort={setSort} />
    </CategoryRoot>
  );
}
