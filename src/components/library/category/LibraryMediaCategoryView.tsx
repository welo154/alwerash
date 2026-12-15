"use client";

import { useState, type ReactNode } from "react";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { ArticleStack, PodcastCompactCard, PodcastFeatureCard } from "@/components/library/home/LibraryHomeParts";
import { articleItemTitle, podcastItemTitle } from "@/components/library/home/library-home-data";
import type { Box } from "./LibraryCategoryChrome";
import {
  CategoryRoot,
  DesktopCategoryShell,
  MobileCategoryShell,
  SlotMeta,
  TabletCategoryShell,
  type CategoryTitle,
  type MetaLook,
} from "./LibraryCategoryShell";
import {
  ARTICLES_GRID_DESKTOP,
  ARTICLES_GRID_MOBILE,
  ARTICLES_GRID_TABLET,
  PODCASTS_GRID_DESKTOP,
  PODCASTS_GRID_MOBILE,
  PODCASTS_GRID_TABLET,
  gridSlot,
  type GridSpec,
} from "./library-grid-layout";
import type { LibraryCategoryId, LibrarySortId } from "./library-nav-data";

type ByLocale<T> = { en: T; ar: T };

type Breakpoint = {
  count: number;
  height: ByLocale<number>;
  spec: ByLocale<GridSpec>;
  title: ByLocale<CategoryTitle>;
  look: ByLocale<MetaLook>;
  card: (arabic: boolean) => ReactNode;
};

type MediaCategory = {
  active: LibraryCategoryId;
  itemTitle: string;
  desktop: Breakpoint & { sortBox: ByLocale<Box>; sortChevron: ByLocale<Box> };
  tablet: Breakpoint;
  mobile: Breakpoint;
};

const ARTICLES: MediaCategory = {
  active: "articles",
  itemTitle: articleItemTitle,
  desktop: {
    count: 15,
    height: { en: 1861, ar: 1852 },
    spec: ARTICLES_GRID_DESKTOP,
    title: { en: { text: "ARTICLES", top: 21.01, inset: 423.94 }, ar: { text: "المقالات", top: 27.87, inset: 428.97 } },
    look: { en: { heart: { w: 21.02, h: 19.13 }, titleWidth: 138 }, ar: { heart: { w: 21.02, h: 19.13 }, titleWidth: 144 } },
    card: () => <ArticleStack />,
    sortBox: { en: { x: 1243.55, y: 23.87, w: 110, h: 32.26 }, ar: { x: 72.05, y: 31.01, w: 110, h: 31.98 } },
    sortChevron: { en: { x: 79.52, y: 14.56, w: 16.99, h: 7.99 }, ar: { x: 16.94, y: 13.99, w: 16.99, h: 7.99 } },
  },
  tablet: {
    count: 12,
    height: { en: 1705, ar: 1694 },
    spec: ARTICLES_GRID_TABLET,
    title: { en: { text: "ARTICLES", top: 80.53, inset: 61 }, ar: { text: "المقالات", top: 78.47, inset: 61 } },
    look: {
      en: { heart: { w: 18, h: 17.08 }, titleWidth: 122 },
      ar: { heart: { w: 20.98, h: 18.84 }, titleWidth: 150, priceColor: "#00000099" },
    },
    card: () => <ArticleStack size="tablet" />,
  },
  mobile: {
    count: 4,
    height: { en: 1861, ar: 1853 },
    spec: ARTICLES_GRID_MOBILE,
    title: { en: { text: "ARTICLES", top: 71.86, inset: 30 }, ar: { text: "مقالات", top: 69.59, inset: 31.99 } },
    look: {
      en: { heart: { w: 21.03, h: 18.8 }, titleWidth: 138.02 },
      ar: { heart: { w: 17.02, h: 14.98 }, titleWidth: 138, fontSize: 16, priceColor: "#787878" },
    },
    card: () => <ArticleStack />,
  },
};

const PODCASTS: MediaCategory = {
  active: "podcasts",
  itemTitle: podcastItemTitle,
  desktop: {
    count: 6,
    height: { en: 1394, ar: 1387 },
    spec: PODCASTS_GRID_DESKTOP,
    title: { en: { text: "PODCASTS", top: 20.96, inset: 423.94 }, ar: { text: "بودكاست", top: 25.98, inset: 423.08 } },
    look: { en: { heart: { w: 21.02, h: 19.13 }, titleWidth: 138 }, ar: { heart: { w: 21.02, h: 19.13 }, titleWidth: 144 } },
    card: (arabic) => <PodcastFeatureCard arabic={arabic} />,
    sortBox: { en: { x: 1243.55, y: 24.06, w: 110, h: 32.04 }, ar: { x: 97.95, y: 31.96, w: 110, h: 32.04 } },
    sortChevron: { en: { x: 79.52, y: 14.35, w: 16.99, h: 8.13 }, ar: { x: 17.11, y: 14.1, w: 16.99, h: 7.89 } },
  },
  tablet: {
    count: 6,
    height: { en: 1290, ar: 1287 },
    spec: PODCASTS_GRID_TABLET,
    title: { en: { text: "PODCASTS", top: 80.43, inset: 61 }, ar: { text: "بودكاست", top: 78.41, inset: 61 } },
    look: {
      en: { heart: { w: 20.98, h: 18.98 }, titleWidth: 138 },
      ar: { heart: { w: 20.98, h: 18.98 }, titleWidth: 150, priceColor: "#00000099" },
    },
    card: (arabic) => <PodcastCompactCard variant={arabic ? "arTablet" : "en"} />,
  },
  mobile: {
    count: 4,
    height: { en: 1600, ar: 1601 },
    spec: PODCASTS_GRID_MOBILE,
    title: { en: { text: "PODCASTS", top: 72.05, inset: 30 }, ar: { text: "بودكاستات", top: 69.4, inset: 29.01 } },
    look: {
      en: { heart: { w: 20.99, h: 19.02 }, titleWidth: 138 },
      ar: { heart: { w: 17.02, h: 15 }, titleWidth: 138, fontSize: 16, priceColor: "#787878" },
    },
    card: (arabic) => <PodcastCompactCard variant={arabic ? "arMobile" : "en"} />,
  },
};

function Grid({
  breakpoint,
  arabic,
  itemTitle,
}: {
  breakpoint: Breakpoint;
  arabic: boolean;
  itemTitle: string;
}) {
  const locale = arabic ? "ar" : "en";
  return (
    <>
      {Array.from({ length: breakpoint.count }, (_, index) => {
        const slot = gridSlot(breakpoint.spec[locale], index);
        return (
          <div key={index}>
            <div className="absolute" style={{ left: slot.cover.x, top: slot.cover.y }}>
              {breakpoint.card(arabic)}
            </div>
            <SlotMeta slot={slot} title={itemTitle} arabic={arabic} look={breakpoint.look[locale]} />
          </div>
        );
      })}
    </>
  );
}

function MediaCategoryView({ category }: { category: MediaCategory }) {
  const arabic = useArabicLayout();
  const locale = arabic ? "ar" : "en";
  const [sort, setSort] = useState<LibrarySortId>("popular");
  const { desktop, tablet, mobile, itemTitle } = category;
  const shared = { arabic, active: category.active, sort, onSort: setSort };
  return (
    <CategoryRoot>
      <DesktopCategoryShell
        {...shared}
        title={desktop.title[locale]}
        height={desktop.height[locale]}
        sortBox={desktop.sortBox[locale]}
        sortChevron={desktop.sortChevron[locale]}
      >
        <Grid breakpoint={desktop} arabic={arabic} itemTitle={itemTitle} />
      </DesktopCategoryShell>
      <TabletCategoryShell {...shared} title={tablet.title[locale]} height={tablet.height[locale]}>
        <Grid breakpoint={tablet} arabic={arabic} itemTitle={itemTitle} />
      </TabletCategoryShell>
      <MobileCategoryShell {...shared} title={mobile.title[locale]} height={mobile.height[locale]}>
        <Grid breakpoint={mobile} arabic={arabic} itemTitle={itemTitle} />
      </MobileCategoryShell>
    </CategoryRoot>
  );
}

export function LibraryArticlesView() {
  return <MediaCategoryView category={ARTICLES} />;
}

export function LibraryPodcastsView() {
  return <MediaCategoryView category={PODCASTS} />;
}
