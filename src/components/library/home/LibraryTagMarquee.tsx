import Link from "@/components/navigation/SiteLink";
import type { CSSProperties } from "react";
import type { HomeTag, TagRow } from "./library-home-data";

const COPIES = 3;

function TagPill({
  tag,
  pillClassName,
  featuredColor,
  hidden,
}: {
  tag: HomeTag;
  pillClassName: string;
  featuredColor: string;
  hidden: boolean;
}) {
  return (
    <Link
      href={`/library/search?q=${encodeURIComponent(tag.query)}`}
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      className={`flex shrink-0 items-center justify-center border border-black/25 px-[16px] text-center font-bold whitespace-nowrap text-black ${pillClassName}`}
      style={{ width: tag.width, backgroundColor: tag.featured ? featuredColor : "white" }}
      dir="auto"
    >
      {tag.label}
    </Link>
  );
}

function Sequence({
  row,
  pillClassName,
  featuredColor,
  hidden,
  style,
  className = "",
}: {
  row: TagRow;
  pillClassName: string;
  featuredColor: string;
  hidden: boolean;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div
      className={`flex shrink-0 ${className}`}
      style={{ gap: row.gap, paddingRight: row.gap, ...style }}
      aria-hidden={hidden || undefined}
    >
      {row.tags.map((tag, index) => (
        <TagPill
          key={`${tag.label}-${index}`}
          tag={tag}
          pillClassName={pillClassName}
          featuredColor={featuredColor}
          hidden={hidden}
        />
      ))}
    </div>
  );
}

/**
 * One row of tag pills drifting sideways forever. `row.offset` is where the first pill
 * sits at rest (Figma x relative to the design frame), so a reduced-motion user sees the design.
 */
export function TagMarqueeRow({
  row,
  frameWidth,
  pillClassName,
  featuredColor,
  className = "",
  style,
}: {
  row: TagRow;
  frameWidth: number;
  pillClassName: string;
  featuredColor: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`library-tag-marquee overflow-hidden ${className}`}
      style={style}
      dir="ltr"
    >
      <div
        className="library-tag-marquee__track relative flex w-max"
        style={
          {
            marginLeft: `calc(${row.offset}px + max(0px, (100% - ${frameWidth}px) / 2))`,
            "--marquee-shift": `${(row.reverse ? 100 : -100) / COPIES}%`,
            animationDuration: `${row.duration}s`,
          } as CSSProperties
        }
      >
        <Sequence
          row={row}
          pillClassName={pillClassName}
          featuredColor={featuredColor}
          hidden
          className="absolute top-0 right-full"
        />
        {Array.from({ length: COPIES }, (_, copy) => (
          <Sequence
            key={copy}
            row={row}
            pillClassName={pillClassName}
            featuredColor={featuredColor}
            hidden={copy > 0}
          />
        ))}
      </div>
    </div>
  );
}
