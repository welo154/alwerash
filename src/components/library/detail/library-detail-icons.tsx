import type { CSSProperties } from "react";
import type { Box } from "./library-detail-layout";

type IconDef = { box: [number, number, number, number]; d: string };

/** Paths from the desktop frame; `box` is the drawing's geometric bounds inside the Figma viewBox. */
export const DETAIL_ICONS = {
  heart: {
    box: [1, 1, 34, 31],
    d: "M32.3783 3.74063C31.5475 2.87177 30.5611 2.18253 29.4755 1.71228C28.3898 1.24204 27.2262 1 26.051 1C24.8758 1 23.7122 1.24204 22.6265 1.71228C21.5409 2.18253 20.5545 2.87177 19.7237 3.74063L17.9996 5.54297L16.2754 3.74063C14.5973 1.98641 12.3213 1.00091 9.94813 1.00091C7.57494 1.00091 5.29895 1.98641 3.62085 3.74063C1.94275 5.49484 1 7.87405 1 10.3549C1 12.8357 1.94275 15.2149 3.62085 16.9691L17.9996 32L32.3783 16.9691C33.2094 16.1007 33.8688 15.0696 34.3186 13.9347C34.7685 12.7998 35 11.5833 35 10.3549C35 9.12642 34.7685 7.91 34.3186 6.7751C33.8688 5.6402 33.2094 4.60908 32.3783 3.74063Z",
  },
  download: {
    box: [1, 1, 35, 35],
    d: "M36 24.3333V32.1111C36 33.1425 35.5903 34.1317 34.861 34.861C34.1317 35.5903 33.1425 36 32.1111 36H4.88889C3.85749 36 2.86834 35.5903 2.13903 34.861C1.40972 34.1317 1 33.1425 1 32.1111V24.3333M28.2222 14.6111L18.5 24.3333L8.77778 14.6111M18.5 24.3333V1",
  },
  share: {
    box: [1, 1, 31, 35],
    d: "M10.6272 21.1425L22.39 28.1075M22.3728 8.8925L10.6272 15.8575M32 6.25C32 9.1495 29.6868 11.5 26.8333 11.5C23.9799 11.5 21.6667 9.1495 21.6667 6.25C21.6667 3.35051 23.9799 1 26.8333 1C29.6868 1 32 3.35051 32 6.25ZM11.3333 18.5C11.3333 21.3995 9.02014 23.75 6.16667 23.75C3.3132 23.75 1 21.3995 1 18.5C1 15.6005 3.3132 13.25 6.16667 13.25C9.02014 13.25 11.3333 15.6005 11.3333 18.5ZM32 30.75C32 33.6495 29.6868 36 26.8333 36C23.9799 36 21.6667 33.6495 21.6667 30.75C21.6667 27.8505 23.9799 25.5 26.8333 25.5C29.6868 25.5 32 27.8505 32 30.75Z",
  },
  chevronDown: {
    box: [0.75, 0.75, 17, 8],
    d: "M0.750002 0.750002L9.25 8.75L17.75 0.750002",
  },
  chevronNext: {
    box: [0.75, 0.75, 6, 13],
    d: "M0.75 0.75L6.75 7.25L0.75 13.75",
  },
  chevronPrev: {
    box: [0.75, 0.75, 6, 13],
    d: "M6.75 0.75L0.75 7.25L6.75 13.75",
  },
  like: {
    box: [1, 1, 26, 23],
    d: "M7.6048 11.3499L12.8886 1C13.9397 1 14.9476 1.36348 15.6908 2.01048C16.434 2.65747 16.8515 3.53499 16.8515 4.44998V9.04995H24.3282C24.7111 9.04617 25.0904 9.11493 25.4398 9.25145C25.7893 9.38797 26.1004 9.58899 26.3517 9.84059C26.603 10.0922 26.7885 10.3883 26.8952 10.7085C27.002 11.0287 27.0276 11.3653 26.9701 11.6949L25.1472 22.0449C25.0516 22.5933 24.7316 23.0932 24.2461 23.4525C23.7606 23.8117 23.1424 24.0061 22.5052 23.9999H7.6048M7.6048 11.3499V23.9999M7.6048 11.3499H3.64192C2.94124 11.3499 2.26926 11.5923 1.7738 12.0236C1.27834 12.4549 1 13.0399 1 13.6499V21.6999C1 22.3099 1.27834 22.8949 1.7738 23.3262C2.26926 23.7575 2.94124 23.9999 3.64192 23.9999H7.6048",
  },
  book: {
    box: [1, 1, 22, 27],
    d: "M1 24.625C1 23.7299 1.36216 22.8715 2.00682 22.2385C2.65148 21.6056 3.52582 21.25 4.4375 21.25H23M1 24.625C1 25.5201 1.36216 26.3786 2.00682 27.0115C2.65148 27.6444 3.52582 28 4.4375 28H23V1H4.4375C3.52582 1 2.65148 1.35558 2.00682 1.98851C1.36216 2.62145 1 3.47989 1 4.375V24.625Z",
  },
} satisfies Record<string, IconDef>;

export type DetailIconName = keyof typeof DETAIL_ICONS;

/**
 * Stroke icon stretched to its Figma bounds. The stroke keeps its CSS width and spills
 * outside the box by half, which is how Figma draws centered strokes.
 */
export function LineIcon({
  name,
  box,
  stroke,
  fill = "none",
  opacity,
  className = "absolute",
  style,
}: {
  name: DetailIconName;
  box: Pick<Box, "w" | "h"> & Partial<Pick<Box, "x" | "y">>;
  stroke: number;
  fill?: string;
  opacity?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const icon: IconDef = DETAIL_ICONS[name];
  return (
    <svg
      aria-hidden
      viewBox={icon.box.join(" ")}
      preserveAspectRatio="none"
      overflow="visible"
      className={`max-w-none ${className}`}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, opacity, ...style }}
    >
      <path
        d={icon.d}
        fill={fill}
        stroke="black"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
