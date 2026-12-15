"use client";

import Link from "next/link";
import { ArticleStack, ItemMeta, SaveHeart } from "@/components/library/home/LibraryHomeParts";
import { articleItemTitle } from "@/components/library/home/library-home-data";
import {
  CategoryNavPills,
  DesktopSidebar,
  PopularFilter,
} from "@/components/library/category/LibraryCategoryChrome";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { pangeaFontFamily } from "@/lib/fonts/pangea";

const DESKTOP_HEIGHT = { en: 1861, ar: 1849 };
const TABLET_HEIGHT = { en: 1704.5, ar: 1704.5 };
const MOBILE_HEIGHT = { en: 1861, ar: 1861 };

const TITLE = articleItemTitle;

function saveLabel(arabic: boolean) {
  return arabic ? `حفظ ${TITLE}` : `Save ${TITLE}`;
}

type Slot = { x: number; y: number; titleX: number; titleY: number; heartX: number; heartY: number };

function desktopSlots(arabic: boolean): Slot[] {
  // ArticleStack 208.93×304.46; Figma tops 254.54 / 684.54 / 1114.54 / 1544.54
  const rows = arabic ? [106.54, 536.54, 966.54, 1396.54] : [104.54, 534.54, 964.54, 1394.54];
  const xsRow1 = arabic ? [82, 332, 582, 832] : [419, 669, 919, 1169];
  const xsRest = arabic ? [77, 327, 577, 827] : [414, 664, 914, 1164];
  const slots: Slot[] = [];
  for (let r = 0; r < 4; r++) {
    const xs = r === 0 ? xsRow1 : xsRest;
    const count = r === 3 ? 3 : 4;
    for (let c = 0; c < count; c++) {
      const x = xs[c];
      const y = rows[r];
      slots.push(
        arabic
          ? { x, y, titleX: x + 56, titleY: y + 316.46, heartX: x + 2, heartY: y + 322.46 }
          : { x, y, titleX: x + 5, titleY: y + 316.46, heartX: x + 173, heartY: y + 322.46 }
      );
    }
  }
  return slots;
}

function tabletSlots(arabic: boolean): Slot[] {
  // 3-col like books tablet; stack scaled via ArticleStack default desktop size is fine at ~209 wide
  const tops = [174.5, 557.13, 939.77, 1322.4];
  const xs = [50, 272, 494];
  const slots: Slot[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const x = xs[c];
      const y = tops[r];
      slots.push(
        arabic
          ? { x, y, titleX: x + 40, titleY: y + 310, heartX: x + 4, heartY: y + 318 }
          : { x, y, titleX: x + 5, titleY: y + 310, heartX: x + 168, heartY: y + 318 }
      );
    }
  }
  return slots;
}

function mobileSlots(arabic: boolean): Slot[] {
  const tops = [175, 625, 1075, 1525];
  return tops.map((y, i) => {
    const x = i === 0 ? 92 : 87;
    return arabic
      ? { x, y, titleX: x + 56, titleY: y + 320, heartX: x + 11, heartY: y + 328 }
      : { x, y, titleX: x + 5, titleY: y + 318, heartX: x + 168, heartY: y + 324 };
  });
}

function DesktopArticles({ arabic }: { arabic: boolean }) {
  const slots = desktopSlots(arabic);
  return (
    <div className="relative mx-auto hidden w-full max-w-[1440px] lg:block" style={{ height: DESKTOP_HEIGHT[arabic ? "ar" : "en"] }}>
      <DesktopSidebar arabic={arabic} />
      {arabic ? (
        <h1 dir="rtl" className="absolute top-[21px] right-[409px] text-[36px] leading-[1.2] font-normal whitespace-nowrap">
          المقالات
        </h1>
      ) : (
        <h1 className="absolute top-[21px] left-[424px] text-[36px] leading-[1.2] font-normal whitespace-nowrap">ARTICLES</h1>
      )}
      <PopularFilter arabic={arabic} style={arabic ? { top: 24, left: 89 } : { top: 24, left: 1244 }} />
      {slots.map((slot, index) => (
        <div key={index}>
          <Link href="/library/categories/articles-section" className="absolute block" style={{ left: slot.x, top: slot.y }} aria-label={TITLE}>
            <ArticleStack />
          </Link>
          <ItemMeta title={TITLE} arabic={arabic} width={138} style={{ left: slot.titleX, top: slot.titleY }} />
          <SaveHeart width={21} height={19} label={saveLabel(arabic)} style={{ left: slot.heartX, top: slot.heartY }} />
        </div>
      ))}
    </div>
  );
}

function TabletArticles({ arabic }: { arabic: boolean }) {
  const slots = tabletSlots(arabic);
  return (
    <div className="relative mx-auto hidden w-full max-w-[744px] min-[744px]:block lg:hidden" style={{ height: TABLET_HEIGHT[arabic ? "ar" : "en"] }}>
      <CategoryNavPills arabic={arabic} size="tablet" />
      {arabic ? (
        <h1 dir="rtl" className="absolute top-[80px] right-[128px] translate-x-full text-[32px] leading-[1.2] font-normal whitespace-nowrap">
          المقالات
        </h1>
      ) : (
        <h1 className="absolute top-[80.53px] left-[61px] text-[32px] leading-[1.2] font-normal whitespace-nowrap">ARTICLES</h1>
      )}
      <PopularFilter arabic={arabic} style={arabic ? { top: 86.42, left: 61 } : { top: 86.42, left: 573 }} />
      {slots.map((slot, index) => (
        <div key={index}>
          <Link href="/library/categories/articles-section" className="absolute block" style={{ left: slot.x, top: slot.y }} aria-label={TITLE}>
            <ArticleStack size="tablet" />
          </Link>
          <ItemMeta title={TITLE} arabic={arabic} width={138} style={{ left: slot.titleX, top: slot.titleY }} />
          <SaveHeart width={21} height={19} label={saveLabel(arabic)} style={{ left: slot.heartX, top: slot.heartY }} />
        </div>
      ))}
    </div>
  );
}

function MobileArticles({ arabic }: { arabic: boolean }) {
  const slots = mobileSlots(arabic);
  return (
    <div className="relative mx-auto w-full max-w-[393px] min-[744px]:hidden" style={{ height: MOBILE_HEIGHT[arabic ? "ar" : "en"] }}>
      <CategoryNavPills arabic={arabic} size="mobile" />
      {arabic ? (
        <h1 dir="rtl" className="absolute top-[69.86px] right-[28px] text-[24px] leading-[1.2] font-normal whitespace-nowrap">
          مقالات
        </h1>
      ) : (
        <h1 className="absolute top-[69.86px] left-[30px] text-[24px] leading-[1.2] font-normal whitespace-nowrap">ARTICLES</h1>
      )}
      <PopularFilter
        arabic={arabic}
        style={arabic ? { top: 110.09, right: 29, left: "auto" } : { top: 110.09, left: 30 }}
        width={arabic ? 76 : 91}
        height={22}
        fontSize={12}
      />
      {slots.map((slot, index) => (
        <div key={index}>
          <Link href="/library/categories/articles-section" className="absolute block" style={{ left: slot.x, top: slot.y }} aria-label={TITLE}>
            <ArticleStack clip={{ x: 124.69, y: 7 }} />
          </Link>
          <ItemMeta title={TITLE} arabic={arabic} width={138} fontSize={arabic ? 16 : 18} style={{ left: slot.titleX, top: slot.titleY }} />
          <SaveHeart width={arabic ? 17 : 21} height={arabic ? 15 : 19} label={saveLabel(arabic)} style={{ left: slot.heartX, top: slot.heartY }} />
        </div>
      ))}
    </div>
  );
}

export function LibraryArticlesView() {
  const arabic = useArabicLayout();
  return (
    <div className="w-full bg-white text-black" style={{ fontFamily: pangeaFontFamily }}>
      <DesktopArticles arabic={arabic} />
      <TabletArticles arabic={arabic} />
      <MobileArticles arabic={arabic} />
    </div>
  );
}
