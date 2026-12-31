"use client";

import Link from "@/components/navigation/SiteLink";
import { useState, type CSSProperties } from "react";
import { libraryCardPrice, libraryCardTitle } from "@/components/library/library-card-copy";
import {
  categoryArt,
  categoryHref,
  homeCopy,
  mobileCardText,
  wideCardText,
  type CategoryKey,
} from "./library-home-data";

/** Figma "Text SemiBold Italic": the font's own italic at its text optical size, not a synthetic slant. */
export const TEXT_SEMIBOLD_ITALIC = "font-semibold not-italic [font-variation-settings:'opsz'_10,'ital'_1]";

const HEART_PATH =
  "M20.1807 2.47974C19.6676 1.94721 19.0583 1.52477 18.3878 1.23656C17.7172 0.948345 16.9985 0.8 16.2727 0.8C15.5468 0.8 14.8281 0.948345 14.1576 1.23656C13.487 1.52477 12.8778 1.94721 12.3646 2.47974L11.2997 3.5844L10.2348 2.47974C9.19835 1.40458 7.79258 0.800557 6.32679 0.800557C4.86099 0.800557 3.45523 1.40458 2.41876 2.47974C1.38229 3.5549 0.8 5.01313 0.8 6.53364C0.8 8.05415 1.38229 9.51238 2.41876 10.5875L11.2997 19.8L20.1807 10.5875C20.6941 10.0553 21.1013 9.42328 21.3791 8.7277C21.657 8.03212 21.8 7.28657 21.8 6.53364C21.8 5.78071 21.657 5.03516 21.3791 4.33958C21.1013 3.64399 20.6941 3.01201 20.1807 2.47974Z";

/** Heart sized by its Figma box; the drawing overflows the box by the stroke like in Figma. */
export function SaveHeart({
  width,
  height,
  label,
  style,
  className = "",
}: {
  width: number;
  height: number;
  label: string;
  style?: CSSProperties;
  className?: string;
}) {
  const [saved, setSaved] = useState(false);
  const padX = width * 0.0381;
  const padY = height * 0.0421;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved}
      onClick={() => setSaved((value) => !value)}
      className={`absolute ${className}`}
      style={{ width, height, ...style }}
    >
      <svg
        viewBox="0 0 22.6 20.6"
        fill="none"
        aria-hidden
        className="absolute max-w-none"
        style={{ left: -padX, top: -padY, width: width + padX * 2, height: height + padY * 2 }}
        preserveAspectRatio="none"
      >
        <path
          d={HEART_PATH}
          fill={saved ? "#1E1E1E" : "white"}
          stroke="#1E1E1E"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

export function BookCover({
  id,
  width,
  height,
  alt,
}: {
  id: string;
  width: number;
  height: number;
  alt: string;
}) {
  return (
    <span
      className="relative block overflow-hidden rounded-r-[20px] shadow-[16px_16px_11px_0px_#0000001a]"
      style={{ width, height }}
    >
      <img
        src={`/library/covers/${id}.webp`}
        alt={alt}
        width={width}
        height={height}
        className="absolute inset-0 size-full max-w-none"
        loading="lazy"
      />
    </span>
  );
}

/** Book title + price under a cover. */
export function ItemMeta({
  title,
  arabic,
  width,
  fontSize = 18,
  priceColor,
  style,
}: {
  title: string;
  arabic: boolean;
  width: number;
  fontSize?: number;
  priceColor?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`absolute leading-[1.2] font-normal text-black ${arabic ? "text-right" : ""}`}
      dir={arabic ? "rtl" : "ltr"}
      style={{ width, fontSize, ...style }}
    >
      <p>{libraryCardTitle(arabic, title)}</p>
      <p style={{ color: priceColor ?? (arabic ? "#707070" : "#00000099") }}>
        {libraryCardPrice(arabic, "Free")}
      </p>
    </div>
  );
}

const ARTICLE_STACK = {
  desktop: {
    box: { w: 208.926, h: 304.459 },
    card: { w: 194.43, h: 295.117 },
    cover: { x: 2.29, y: 2.46, w: 194, h: 294 },
    clip: { x: 120.69, y: -4.54, w: 21.671, h: 55.238, innerW: 16.222, innerH: 53.856 },
    clipImage: { src: "/library/home/article-clip.svg", w: 22.02, h: 59.46 },
  },
  tablet: {
    box: { w: 184.951, h: 269.521 },
    card: { w: 172.118, h: 261.251 },
    cover: { x: 2, y: 2.1, w: 172, h: 261 },
    clip: { x: 106.83, y: -4.02, w: 19.185, h: 48.899, innerW: 14.36, innerH: 47.676 },
    clipImage: { src: "/library/home/article-clip-tablet.svg", w: 20.16, h: 53.28 },
  },
};

/** Green rotated card behind an article cover with a paperclip. */
export function ArticleStack({
  size = "desktop",
  clip,
}: {
  size?: keyof typeof ARTICLE_STACK;
  clip?: { x: number; y: number };
}) {
  const geo = ARTICLE_STACK[size];
  const clipAt = clip ?? geo.clip;
  return (
    <span className="relative block" style={{ width: geo.box.w, height: geo.box.h }}>
      <span className="absolute inset-0 flex items-center justify-center">
        <span
          className="block shrink-0 rotate-[-2.86deg] rounded-[20px] bg-[#8af396] shadow-[16px_16px_11px_0px_#0000001a,inset_-3px_0px_5px_0px_#00000040]"
          style={{ width: geo.card.w, height: geo.card.h }}
        />
      </span>
      <span
        className="absolute block overflow-hidden rounded-[20px] shadow-[16px_16px_11px_0px_#0000001a]"
        style={{ left: geo.cover.x, top: geo.cover.y, width: geo.cover.w, height: geo.cover.h }}
      >
        <img
          src="/library/home/article-cover.webp"
          alt=""
          width={geo.cover.w}
          height={geo.cover.h}
          className="absolute inset-0 size-full max-w-none"
          loading="lazy"
        />
        <span className="absolute inset-0 rounded-[20px] shadow-[inset_-3px_0px_5px_0px_#00000040]" />
      </span>
      <span
        className="absolute flex items-center justify-center"
        style={{ left: clipAt.x, top: clipAt.y, width: geo.clip.w, height: geo.clip.h }}
      >
        <span
          className="relative block shrink-0 rotate-[5.9deg]"
          style={{ width: geo.clip.innerW, height: geo.clip.innerH }}
        >
          <img
            src={geo.clipImage.src}
            alt=""
            width={geo.clipImage.w}
            height={geo.clipImage.h}
            className="absolute max-w-none"
            style={{ left: -1, top: -3.8, width: geo.clipImage.w, height: geo.clipImage.h }}
          />
        </span>
      </span>
    </span>
  );
}

/** Speech-bubble podcast card with real text on top. */
export function PodcastFeatureCard({ arabic }: { arabic: boolean }) {
  return (
    <span className="relative block h-[350px] w-[517px]">
      <img
        src="/library/home/podcast-card-bubble.svg"
        alt=""
        width={457.808}
        height={316.678}
        className="absolute top-0 left-0 h-[316.678px] w-[457.808px] max-w-none rotate-180"
      />
      <img
        src="/library/home/podcast-card-photo.webp"
        alt=""
        width={493.808}
        height={350.678}
        className="absolute top-[21.01px] left-[22.98px] h-[350.678px] w-[493.808px] max-w-none"
        loading="lazy"
      />
      {arabic ? (
        <span dir="rtl" className="absolute top-[211px] left-[279px] w-[142px] text-right leading-[1.28] text-white">
          <span className="block text-[20px]">محمد حسام وعلي مصطفى</span>
          <span className="absolute top-[55px] right-0 text-[16px] whitespace-nowrap">المحركون</span>
        </span>
      ) : (
        <span className="absolute top-[226px] left-[71px] w-[190px] leading-[1.28] text-white">
          <span className="block text-[18px]">MOHAMED HOSSAM &amp; ALY MOSTAFA</span>
          <span className="absolute top-[47px] left-0 text-[16px] whitespace-nowrap">Animators</span>
        </span>
      )}
    </span>
  );
}

const PODCAST_COMPACT_TEXT = {
  en: { left: 52, top: 195.1, width: 173, nameSize: 18, roleSize: 14, roleTop: 47.9 },
  arTablet: { left: 143.96, top: 178.92, width: 142.03, nameSize: 20, roleSize: 16, roleTop: 55.18 },
  arMobile: { left: 118.02, top: 195.06, width: 173, nameSize: 18, roleSize: 14, roleTop: 47.95 },
};

/** Smaller speech-bubble podcast card used on tablet and mobile. */
export function PodcastCompactCard({ variant }: { variant: keyof typeof PODCAST_COMPACT_TEXT }) {
  const text = PODCAST_COMPACT_TEXT[variant];
  const arabic = variant !== "en";
  return (
    <span className="relative block h-[304px] w-[346.5px]">
      <img
        src="/library/home/podcast-card-bubble-small.svg"
        alt=""
        width={315}
        height={277}
        className="absolute top-0 left-0 h-[277px] w-[315px] max-w-none"
      />
      <img
        src="/library/home/podcast-card-photo-small.webp"
        alt=""
        width={341.5}
        height={304.005}
        className="absolute top-[27px] left-[32px] h-[304.005px] w-[341.5px] max-w-none"
        loading="lazy"
      />
      <span
        dir={arabic ? "rtl" : "ltr"}
        className={`absolute leading-[1.28] text-white ${arabic ? "text-right" : ""}`}
        style={{ left: text.left, top: text.top, width: text.width }}
      >
        <span className="block" style={{ fontSize: text.nameSize }}>
          {arabic ? "محمد حسام وعلي مصطفى" : "MOHAMED HOSSAM & ALY MOSTAFA"}
        </span>
        <span
          className={`absolute whitespace-nowrap ${arabic ? "right-0" : "left-0"}`}
          style={{ top: text.roleTop, fontSize: text.roleSize }}
        >
          {arabic ? "المحركون" : "Animators"}
        </span>
      </span>
    </span>
  );
}

function CardArrow({ x, y, direction }: { x: number; y: number; direction: "ne" | "se" | "sw" }) {
  const transform = direction === "ne" ? "rotate(-90deg)" : direction === "sw" ? "scaleX(-1)" : undefined;
  return (
    <img
      src="/library/home/icon-card-arrow.svg"
      alt=""
      width={22.5}
      height={22.5}
      className="absolute max-w-none"
      style={{ left: x - 1.25, top: y - 1.25, width: 22.5, height: 22.5, transform }}
    />
  );
}

function AllPill({ arabic, x, rounded }: { arabic: boolean; x: number; rounded: string }) {
  return (
    <span
      className={`absolute top-[47px] flex h-[36px] items-center justify-center border border-black/25 bg-white px-[16px] pt-[2px] text-[18px] leading-[19.6px] whitespace-nowrap text-[#141413] ${rounded}`}
      style={{ left: x }}
    >
      {homeCopy[arabic ? "ar" : "en"].all}
    </span>
  );
}

/** 584×347 card used on desktop and tablet. */
export function WideCategoryCard({
  category,
  textSet,
  style,
  className = "",
}: {
  category: CategoryKey;
  textSet: keyof typeof wideCardText;
  style?: CSSProperties;
  className?: string;
}) {
  const text = wideCardText[textSet][category];
  const art = categoryArt[category].desktop;
  const arabic = textSet !== "en";
  const greenX = category === "podcasts" ? 281 : 278;
  const greenW = category === "podcasts" ? 300 : 306;
  return (
    <Link
      href={categoryHref[category]}
      className={`relative block h-[347px] w-[584px] shrink-0 ${className}`}
      style={style}
      dir="ltr"
    >
      <span className="absolute top-0 left-0 h-[347px] w-[370px] rounded-[50px] border border-black/25 bg-white" />
      <span
        className="absolute top-0 h-[347px] overflow-hidden rounded-[50px] border border-white/25 bg-[#07423c]"
        style={{ left: greenX, width: greenW }}
      >
        <img
          src={categoryArt[category].src}
          alt=""
          width={art.w}
          height={art.h}
          className="absolute max-w-none"
          style={{ left: art.x - greenX - 1, top: art.y - 1, width: art.w, height: art.h }}
          loading="lazy"
        />
      </span>
      <AllPill arabic={arabic} x={textSet === "arTablet" ? 45 : 44} rounded="rounded-[8px]" />
      <span
        className="absolute text-[32px] leading-[41px] whitespace-nowrap text-black"
        style={{ left: text.labelX, top: text.labelY }}
        dir={arabic ? "rtl" : "ltr"}
      >
        {text.label.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
      <CardArrow x={text.iconX} y={text.iconY} direction="ne" />
    </Link>
  );
}

/** 315×519 card used on mobile. */
export function MobileCategoryCard({
  category,
  arabic,
}: {
  category: CategoryKey;
  arabic: boolean;
}) {
  const text = mobileCardText[arabic ? "ar" : "en"][category];
  const art = categoryArt[category].mobile;
  return (
    <Link
      href={categoryHref[category]}
      className="relative block h-[519px] w-[315px] shrink-0"
      dir="ltr"
    >
      <span className="absolute top-0 left-0 h-[347px] w-[315px] rounded-[50px] border border-black/25 bg-white" />
      <span className="absolute top-[228px] left-0 h-[291px] w-[315px] overflow-hidden rounded-[50px] border border-white/25 bg-[#07423c]">
        <img
          src={categoryArt[category].src}
          alt=""
          width={art.w}
          height={art.h}
          className="absolute max-w-none"
          style={{ left: art.x - 1, top: art.y - 228 - 1, width: art.w, height: art.h }}
          loading="lazy"
        />
      </span>
      <AllPill arabic={arabic} x={text.allX} rounded="rounded-[23px]" />
      <span
        className={`absolute text-[32px] leading-[41px] whitespace-nowrap text-black ${arabic ? "text-right" : ""}`}
        style={{ left: text.labelX, top: text.labelY }}
        dir={arabic ? "rtl" : "ltr"}
      >
        {text.label.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
      <CardArrow x={text.iconX} y={text.iconY} direction={arabic ? "sw" : "se"} />
    </Link>
  );
}
