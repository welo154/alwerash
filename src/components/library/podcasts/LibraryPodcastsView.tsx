"use client";

import Link from "next/link";
import {
  ItemMeta,
  PodcastCompactCard,
  PodcastFeatureCard,
  SaveHeart,
} from "@/components/library/home/LibraryHomeParts";
import { podcastItemTitle } from "@/components/library/home/library-home-data";
import {
  CategoryNavPills,
  DesktopSidebar,
  PopularFilter,
} from "@/components/library/category/LibraryCategoryChrome";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { pangeaFontFamily } from "@/lib/fonts/pangea";

const DESKTOP_HEIGHT = { en: 1410, ar: 1410 };
const TABLET_HEIGHT = { en: 1336, ar: 1336 };
const MOBILE_HEIGHT = { en: 1714, ar: 1714 };

const TITLE = podcastItemTitle;

function saveLabel(arabic: boolean) {
  return arabic ? `حفظ ${TITLE}` : `Save ${TITLE}`;
}

type Slot = { x: number; y: number; titleX: number; titleY: number; heartX: number; heartY: number };

function desktopSlots(arabic: boolean): Slot[] {
  // Figma bubble tops 251 / 669 / 1087; cols 399 / 889 → main = Figma − 150
  // AR mirrored toward the left like the books grid.
  const rows = [101, 519, 937];
  const xs = arabic ? [62, 552] : [399, 889];
  const slots: Slot[] = [];
  for (const y of rows) {
    for (const x of xs) {
      slots.push(
        arabic
          ? { x, y, titleX: x + 56, titleY: y + 389, heartX: x + 2, heartY: y + 395 }
          : { x, y, titleX: x + 43, titleY: y + 389, heartX: x + 216, heartY: y + 388 }
      );
    }
  }
  return slots;
}

function tabletSlots(arabic: boolean): Slot[] {
  // Bubble 315×277 at Figma (34|367, 284|664|1043); main = Figma − 138.5
  const rows = [145.5, 525.5, 904.5];
  const xs = [34, 367];
  const slots: Slot[] = [];
  for (const y of rows) {
    for (const x of xs) {
      slots.push(
        arabic
          ? { x, y, titleX: x + 49, titleY: y + 304, heartX: x + 4, heartY: y + 312 }
          : { x, y, titleX: x + 49, titleY: y + 304, heartX: x + 256, heartY: y + 312 }
      );
    }
  }
  return slots;
}

function mobileSlots(arabic: boolean): Slot[] {
  // Figma tops 266 / 646 / 1026 / 1406; main = Figma − 114
  const tops = [152, 532, 912, 1292];
  const xs = [25, 25, 25, 30];
  return tops.map((y, i) => {
    const x = xs[i];
    return arabic
      ? { x, y, titleX: x + 56, titleY: y + 312, heartX: x + 11, heartY: y + 320 }
      : { x, y, titleX: x + 56, titleY: y + 312, heartX: x + 256, heartY: y + 312 };
  });
}

function DesktopPodcasts({ arabic }: { arabic: boolean }) {
  const slots = desktopSlots(arabic);
  return (
    <div className="relative mx-auto hidden w-full max-w-[1440px] lg:block" style={{ height: DESKTOP_HEIGHT[arabic ? "ar" : "en"] }}>
      <DesktopSidebar arabic={arabic} />
      {arabic ? (
        <h1 dir="rtl" className="absolute top-[34px] right-[409px] text-[36px] leading-[1.2] font-normal whitespace-nowrap">
          البودكاست
        </h1>
      ) : (
        <h1 className="absolute top-[34px] left-[424px] text-[36px] leading-[1.2] font-normal whitespace-nowrap">PODCASTS</h1>
      )}
      <PopularFilter arabic={arabic} style={arabic ? { top: 38, left: 89 } : { top: 38, left: 1244 }} />
      {slots.map((slot, index) => (
        <div key={index}>
          <Link href="/library/categories/podcasts-section" className="absolute block" style={{ left: slot.x, top: slot.y }} aria-label={TITLE}>
            <PodcastFeatureCard arabic={arabic} />
          </Link>
          <ItemMeta title={TITLE} arabic={arabic} width={138} style={{ left: slot.titleX, top: slot.titleY }} />
          <SaveHeart width={21} height={19} label={saveLabel(arabic)} style={{ left: slot.heartX, top: slot.heartY }} />
        </div>
      ))}
    </div>
  );
}

function TabletPodcasts({ arabic }: { arabic: boolean }) {
  const slots = tabletSlots(arabic);
  const variant = arabic ? "arTablet" : "en";
  return (
    <div className="relative mx-auto hidden w-full max-w-[744px] min-[744px]:block lg:hidden" style={{ height: TABLET_HEIGHT[arabic ? "ar" : "en"] }}>
      <CategoryNavPills arabic={arabic} size="tablet" />
      {arabic ? (
        <h1 dir="rtl" className="absolute top-[80px] right-[128px] translate-x-full text-[32px] leading-[1.2] font-normal whitespace-nowrap">
          البودكاست
        </h1>
      ) : (
        <h1 className="absolute top-[80.43px] left-[61px] text-[32px] leading-[1.2] font-normal whitespace-nowrap">PODCASTS</h1>
      )}
      <PopularFilter arabic={arabic} style={arabic ? { top: 86.5, left: 61 } : { top: 86.5, left: 573 }} />
      {slots.map((slot, index) => (
        <div key={index}>
          <Link href="/library/categories/podcasts-section" className="absolute block" style={{ left: slot.x, top: slot.y }} aria-label={TITLE}>
            <PodcastCompactCard variant={variant} />
          </Link>
          <ItemMeta title={TITLE} arabic={arabic} width={138} style={{ left: slot.titleX, top: slot.titleY }} />
          <SaveHeart width={21} height={19} label={saveLabel(arabic)} style={{ left: slot.heartX, top: slot.heartY }} />
        </div>
      ))}
    </div>
  );
}

function MobilePodcasts({ arabic }: { arabic: boolean }) {
  const slots = mobileSlots(arabic);
  const variant = arabic ? "arMobile" : "en";
  return (
    <div className="relative mx-auto w-full max-w-[393px] min-[744px]:hidden" style={{ height: MOBILE_HEIGHT[arabic ? "ar" : "en"] }}>
      <CategoryNavPills arabic={arabic} size="mobile" />
      {arabic ? (
        <h1 dir="rtl" className="absolute top-[70px] right-[28px] text-[24px] leading-[1.2] font-normal whitespace-nowrap">
          بودكاست
        </h1>
      ) : (
        <h1 className="absolute top-[70px] left-[30px] text-[24px] leading-[1.2] font-normal whitespace-nowrap">PODCASTS</h1>
      )}
      <PopularFilter
        arabic={arabic}
        style={arabic ? { top: 110, right: 29, left: "auto" } : { top: 110, left: 30 }}
        width={arabic ? 76 : 91}
        height={22}
        fontSize={12}
      />
      {slots.map((slot, index) => (
        <div key={index}>
          <Link href="/library/categories/podcasts-section" className="absolute block" style={{ left: slot.x, top: slot.y }} aria-label={TITLE}>
            <PodcastCompactCard variant={variant} />
          </Link>
          <ItemMeta title={TITLE} arabic={arabic} width={138} fontSize={arabic ? 16 : 18} style={{ left: slot.titleX, top: slot.titleY }} />
          <SaveHeart width={21} height={19} label={saveLabel(arabic)} style={{ left: slot.heartX, top: slot.heartY }} />
        </div>
      ))}
    </div>
  );
}

export function LibraryPodcastsView() {
  const arabic = useArabicLayout();
  return (
    <div className="w-full bg-white text-black" style={{ fontFamily: pangeaFontFamily }}>
      <DesktopPodcasts arabic={arabic} />
      <TabletPodcasts arabic={arabic} />
      <MobilePodcasts arabic={arabic} />
    </div>
  );
}
