"use client";

import Link from "@/components/navigation/SiteLink";
import type { CSSProperties, ReactNode } from "react";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { getLibraryBookById } from "@/components/library/library-books";
import { pangeaFontFamily } from "@/lib/fonts/pangea";
import {
  articleItemTitle,
  categoryHref,
  categoryOrder,
  desktopGrid,
  homeCopy,
  homeTags,
  podcastItemTitle,
} from "./library-home-data";
import {
  ArticleStack,
  BookCover,
  ItemMeta,
  MobileCategoryCard,
  PodcastFeatureCard,
  SaveHeart,
  TEXT_SEMIBOLD_ITALIC,
  WideCategoryCard,
} from "./LibraryHomeParts";
import { TagMarqueeRow } from "./LibraryTagMarquee";

/** Main heights per locale so the shared footer starts where the Figma frames put it. */
const DESKTOP_HEIGHT = { en: 3157, ar: 3116 };
const TABLET_HEIGHT = { en: 2134, ar: 2123 };
const MOBILE_HEIGHT = { en: 2011, ar: 2002 };

const FULL_BLEED = "absolute left-1/2 w-screen -translate-x-1/2";
const SCROLL_ROW =
  "flex overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

function bookTitle(id: string) {
  return getLibraryBookById(id)?.title ?? "";
}

function saveLabel(arabic: boolean, title: string) {
  return arabic ? `حفظ ${title}` : `Save ${title}`;
}

/** Horizontal scroller that keeps its first item on the design frame's edge. */
function FrameScroller({
  frameWidth,
  inset,
  arabic,
  gap,
  top,
  height,
  children,
  align = "start",
  bleedTop = 0,
}: {
  frameWidth: number;
  inset: number;
  arabic: boolean;
  gap: number;
  top: number;
  height: number;
  children: ReactNode;
  align?: "start" | "end";
  /** Room above the row for decorations (e.g. paper clips); a scroller clips both axes. */
  bleedTop?: number;
}) {
  const edge = `calc(${inset}px + max(0px, (100vw - ${frameWidth}px) / 2))`;
  return (
    <div
      className={`${FULL_BLEED} ${SCROLL_ROW} ${align === "end" ? "items-end" : "items-start"}`}
      dir={arabic ? "rtl" : "ltr"}
      style={{
        top: top - bleedTop,
        height: height + bleedTop,
        paddingTop: bleedTop,
        gap,
        paddingInlineStart: edge,
        paddingInlineEnd: edge,
      }}
    >
      {children}
    </div>
  );
}

function DesktopHome({ arabic }: { arabic: boolean }) {
  const locale = arabic ? "ar" : "en";
  const tags = homeTags.desktop[locale];
  const pill = `h-[45px] text-[24px] leading-[19.6px] ${arabic ? "rounded-[23px]" : "rounded-[8px]"}`;
  const cardPositions: Record<(typeof categoryOrder)[number], CSSProperties> = {
    books: { left: 119, top: 802 },
    articles: { left: 743, top: 802 },
    podcasts: { left: 119, top: 1178.8 },
    references: { left: 743, top: 1178.8 },
  };

  return (
    <div className="relative mx-auto hidden w-full max-w-[1440px] lg:block" style={{ height: DESKTOP_HEIGHT[locale] }}>
      <img
        src="/library/home/hero-desktop.webp"
        alt=""
        width={1440}
        height={622}
        className="absolute top-0 left-0 h-[622px] w-[1440px] max-w-none"
        fetchPriority="high"
      />

      {arabic ? (
        <h1 dir="rtl" className="absolute top-[625px] left-[119px] text-[48px] leading-[1.2] font-normal whitespace-nowrap">
          {homeCopy.ar.titleDesktop}
        </h1>
      ) : (
        <h1 className="absolute top-[626px] left-[119px] text-[48px] leading-[1.2] font-normal whitespace-nowrap">
          <span className="block">{homeCopy.en.titleLead.trim()}</span>
          <span className={`block ${TEXT_SEMIBOLD_ITALIC}`}>{homeCopy.en.titleEm}</span>
        </h1>
      )}
      <p
        dir={arabic ? "rtl" : "ltr"}
        className={`absolute left-[926px] w-[403px] text-left text-[24px] leading-[1.27] ${arabic ? "top-[638px]" : "top-[639px]"}`}
      >
        {homeCopy[locale].bodyDesktop}
      </p>

      {categoryOrder.map((category) => (
        <WideCategoryCard
          key={category}
          category={category}
          textSet={arabic ? "arDesktop" : "en"}
          className="!absolute"
          style={cardPositions[category]}
        />
      ))}

      {tags.map((row, index) => (
        <TagMarqueeRow
          key={index}
          row={row}
          frameWidth={1440}
          pillClassName={pill}
          featuredColor={arabic ? "#64e1ff" : "#66e0f2"}
          className={FULL_BLEED}
          style={{ top: arabic ? [1631.2, 1691][index] : [1636.2, 1692.2][index] }}
        />
      ))}

      {desktopGrid.map(({ item, en, ar }, index) => {
        const meta = arabic ? ar : en;
        const title =
          item.kind === "book" ? bookTitle(item.id) : item.kind === "podcast" ? podcastItemTitle : articleItemTitle;
        const href =
          item.kind === "book"
            ? `/library/books/${item.id}`
            : item.kind === "podcast"
              ? categoryHref.podcasts
              : categoryHref.articles;
        return (
          <div key={index}>
            <Link href={href} className="absolute block" style={{ left: item.x, top: item.top }} aria-label={title}>
              {item.kind === "book" ? (
                <BookCover id={item.id} width={194} height={294.464} alt="" />
              ) : item.kind === "podcast" ? (
                <PodcastFeatureCard arabic={arabic} />
              ) : (
                <ArticleStack />
              )}
            </Link>
            <ItemMeta
              title={title}
              arabic={arabic}
              width={arabic ? 144 : 138}
              style={{ left: arabic ? meta.titleX - 6 : meta.titleX, top: meta.titleY }}
            />
            <SaveHeart width={21} height={19} label={saveLabel(arabic, title)} style={{ left: meta.heartX, top: meta.heartY }} />
          </div>
        );
      })}
    </div>
  );
}

function TabletHome({ arabic }: { arabic: boolean }) {
  const locale = arabic ? "ar" : "en";
  const tags = homeTags.tablet[locale];

  return (
    <div
      className="relative mx-auto hidden w-full max-w-[744px] min-[744px]:block lg:hidden"
      style={{ height: TABLET_HEIGHT[locale] }}
    >
      <img
        src="/library/home/hero-tablet.webp"
        alt=""
        width={744}
        height={830}
        className="absolute top-[-18.5px] left-0 h-[830px] w-[744px] max-w-none"
        fetchPriority="high"
      />

      {arabic ? (
        <>
          <h1 dir="rtl" className="absolute top-[830.46px] right-[61px] text-[40px] leading-[1.2] font-normal whitespace-nowrap">
            {homeCopy.ar.titleLead}
            <span className="font-semibold">{homeCopy.ar.titleEmTablet}</span>
          </h1>
          <p dir="rtl" className="absolute top-[913.5px] right-[61px] w-[403px] text-right text-[24px] leading-[1.27]">
            {homeCopy.ar.bodyTablet}
          </p>
        </>
      ) : (
        <>
          <h1 className="absolute top-[803.46px] left-[234.5px] -translate-x-1/2 text-center text-[40px] leading-[1.2] font-normal whitespace-nowrap">
            <span className="block">{homeCopy.en.titleLead.trim()}</span>
            <span className={`block ${TEXT_SEMIBOLD_ITALIC}`}>{homeCopy.en.titleEm}</span>
          </h1>
          <p className="absolute top-[920.5px] left-[61px] w-[403px] text-[24px] leading-[1.27]">
            {homeCopy.en.bodyDesktop}
          </p>
        </>
      )}

      <FrameScroller
        frameWidth={744}
        inset={61}
        arabic={arabic}
        gap={30}
        top={arabic ? 1072.5 : 1089.5}
        height={347}
      >
        {categoryOrder.map((category) => (
          <WideCategoryCard key={category} category={category} textSet={arabic ? "arTablet" : "en"} />
        ))}
      </FrameScroller>

      {tags.map((row, index) => (
        <TagMarqueeRow
          key={index}
          row={row}
          frameWidth={744}
          pillClassName="h-[45px] rounded-[23px] text-[24px] leading-[19.6px]"
          featuredColor="#64e1ff"
          className={FULL_BLEED}
          style={{ top: [1517.5, 1573.5][index] }}
        />
      ))}

      {arabic ? <TabletArabicBooks /> : <TabletEnglishBooks />}
    </div>
  );
}

function TabletEnglishBooks() {
  const ids = ["secret-lives-of-color", "editing-by-design", "design-dk", "interior-design-handbook", "green-portrait"];
  return (
    <FrameScroller frameWidth={744} inset={64} arabic={false} gap={59} top={1708.5} height={420}>
      {ids.map((id) => {
        const title = bookTitle(id);
        return (
          <div key={id} className="relative h-[420px] w-[194px] shrink-0">
            <Link href={`/library/books/${id}`} className="absolute top-0 left-0 block" aria-label={title}>
              <BookCover id={id} width={194} height={294.464} alt="" />
            </Link>
            <ItemMeta title={title} arabic={false} width={138} style={{ left: 0, top: 314 }} />
            <SaveHeart width={21} height={19} label={saveLabel(false, title)} style={{ left: 168, top: 320 }} />
          </div>
        );
      })}
    </FrameScroller>
  );
}

function TabletArabicBooks() {
  const items: ({ kind: "book"; id: string } | { kind: "article" })[] = [
    { kind: "book", id: "design-dk" },
    { kind: "article" },
    { kind: "book", id: "secret-lives-of-color" },
    { kind: "book", id: "editing-by-design" },
    { kind: "book", id: "interior-design-handbook" },
  ];
  const gaps = [0, 52, 57, 57, 57];
  return (
    <FrameScroller frameWidth={744} inset={60} arabic gap={0} top={1715} height={420} bleedTop={16}>
      {items.map((item, index) => {
        if (item.kind === "article") {
          return (
            <div key="article" className="relative h-[420px] w-[208.926px] shrink-0" style={{ marginInlineStart: gaps[index] }}>
              <Link href={categoryHref.articles} className="absolute top-[0.04px] left-0 block" aria-label={articleItemTitle}>
                <ArticleStack />
              </Link>
              <ItemMeta title={articleItemTitle} arabic width={141} style={{ left: 54, top: 316.6 }} />
              <SaveHeart width={21} height={19} label={saveLabel(true, articleItemTitle)} style={{ left: 2, top: 322.4 }} />
            </div>
          );
        }
        const title = bookTitle(item.id);
        return (
          <div key={item.id} className="relative h-[420px] w-[194px] shrink-0" style={{ marginInlineStart: gaps[index] }}>
            <Link href={`/library/books/${item.id}`} className="absolute top-[2.5px] left-0 block" aria-label={title}>
              <BookCover id={item.id} width={194} height={294.464} alt="" />
            </Link>
            <ItemMeta title={title} arabic width={142} style={{ left: 52, top: 316.6 }} />
            <SaveHeart width={21} height={19} label={saveLabel(true, title)} style={{ left: 0, top: 322.4 }} />
          </div>
        );
      })}
    </FrameScroller>
  );
}

function MobileHome({ arabic }: { arabic: boolean }) {
  const locale = arabic ? "ar" : "en";
  const tags = homeTags.mobile[locale];

  return (
    <div className="relative mx-auto w-full max-w-[393px] min-[744px]:hidden" style={{ height: MOBILE_HEIGHT[locale] }}>
      <img
        src="/library/home/hero-mobile.webp"
        alt=""
        width={393}
        height={742}
        className="absolute top-0 left-0 h-[742px] w-[393px] max-w-none"
        fetchPriority="high"
      />

      {arabic ? (
        <>
          <h1 dir="rtl" className="absolute top-[750px] right-[29px] text-[32px] leading-[1.2] font-normal whitespace-nowrap">
            {homeCopy.ar.titleLead}
            <span className="font-semibold">{homeCopy.ar.titleEmMobile}</span>
          </h1>
          <p dir="rtl" className="absolute top-[811px] right-[29px] w-[315px] text-right text-[20px] leading-[1.27]">
            {homeCopy.ar.bodyMobile}
          </p>
        </>
      ) : (
        <>
          <h1 className="absolute top-[734px] left-[30px] leading-[1.2] font-normal whitespace-nowrap">
            <span className="block text-[32px]">{homeCopy.en.titleLead.trim()}</span>
            <span className={`block text-[36px] ${TEXT_SEMIBOLD_ITALIC}`}>{homeCopy.en.titleEm}</span>
          </h1>
          <p className="absolute top-[845px] left-[30px] w-[315px] text-[20px] leading-[1.27]">
            {homeCopy.en.bodyMobile}
          </p>
        </>
      )}

      <FrameScroller frameWidth={393} inset={30} arabic={arabic} gap={19} top={arabic ? 962 : 995} height={519}>
        {categoryOrder.map((category) => (
          <MobileCategoryCard key={category} category={category} arabic={arabic} />
        ))}
      </FrameScroller>

      {tags.map((row, index) => (
        <TagMarqueeRow
          key={index}
          row={row}
          frameWidth={393}
          pillClassName="h-[27px] rounded-[23px] text-[18px] leading-[19.6px]"
          featuredColor="#64e1ff"
          className={FULL_BLEED}
          style={{ top: arabic ? [1532, 1569][index] : [1581, 1618][index] }}
        />
      ))}

      {arabic ? <MobileArabicBooks /> : <MobileEnglishBooks />}
    </div>
  );
}

function MobileEnglishBooks() {
  const ids = ["kafka-dream", "blue-day-film", "work", "futurism", "doodle-school"];
  return (
    <FrameScroller frameWidth={393} inset={30} arabic={false} gap={50} top={1696} height={380}>
      {ids.map((id) => {
        const title = bookTitle(id);
        return (
          <div key={id} className="relative h-[380px] w-[172.047px] shrink-0">
            <Link href={`/library/books/${id}`} className="absolute top-0 left-0 block" aria-label={title}>
              <BookCover id={id} width={172.047} height={261.143} alt="" />
            </Link>
            <ItemMeta title={title} arabic={false} width={122.4} style={{ left: 0, top: 278.47 }} />
            <SaveHeart width={18.624} height={16.85} label={saveLabel(false, title)} style={{ left: 153.42, top: 277.58 }} />
          </div>
        );
      })}
    </FrameScroller>
  );
}

function MobileArabicBooks() {
  const ids = ["secret-lives-of-color", "editing-by-design", "design-dk"];
  return (
    <FrameScroller frameWidth={393} inset={28} arabic gap={40} top={1689} height={420} bleedTop={16}>
      <div className="relative h-[420px] w-[208.926px] shrink-0">
        <Link href={categoryHref.articles} className="absolute top-0 left-0 block" aria-label={articleItemTitle}>
          <ArticleStack clip={{ x: 124.69, y: 7 }} />
        </Link>
        <ItemMeta title={articleItemTitle} arabic width={138} fontSize={16} priceColor="#787878" style={{ left: 60, top: 321.5 }} />
        <SaveHeart width={17} height={15} label={saveLabel(true, articleItemTitle)} style={{ left: 15, top: 328 }} />
      </div>
      {ids.map((id) => {
        const title = bookTitle(id);
        return (
          <div key={id} className="relative h-[420px] w-[194px] shrink-0">
            <Link href={`/library/books/${id}`} className="absolute top-[3.75px] left-0 block" aria-label={title}>
              <BookCover id={id} width={194} height={294.464} alt="" />
            </Link>
            <ItemMeta title={title} arabic width={138} fontSize={16} priceColor="#787878" style={{ left: 56, top: 317.75 }} />
            <SaveHeart width={17} height={15} label={saveLabel(true, title)} style={{ left: 11, top: 324.75 }} />
          </div>
        );
      })}
    </FrameScroller>
  );
}

export function LibraryHomeView() {
  const arabic = useArabicLayout();
  return (
    <div className="w-full bg-white text-black" style={{ fontFamily: pangeaFontFamily }}>
      <DesktopHome arabic={arabic} />
      <TabletHome arabic={arabic} />
      <MobileHome arabic={arabic} />
    </div>
  );
}
