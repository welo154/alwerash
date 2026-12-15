/**
 * Figma geometry for the book detail page (Library 8), one entry per breakpoint and locale.
 * Page chrome is in main-relative pixels (Figma − 150 desktop, − 138.5 tablet, − 114 mobile).
 * Card contents are relative to the card's padding box; Arabic `inset`/`edge` values are measured from the right.
 */

export type Box = { x: number; y: number; w: number; h: number };
export type IconBox = Box & { stroke: number };
type Pt = { x: number; y: number };

type TextBlock = { top: number; inset: number; size: number; lines?: number };

export type Pill = { c: number; y: number; w?: number };

export type StatsLayout = {
  top: number;
  x: number;
  w: number;
  h: number;
  /** Full-black 0.3px dividers; the outer frame is the lighter 60% stroke. */
  dividers: { x: number; y: number; h: number }[];
  avatars: { xs: number[]; y: number; d: number; size: number };
  /** EN: left edge; AR: right edge. */
  reads: Pt & { size: number; w?: number };
  book: IconBox;
  pages: Pt & { size: number };
  like: IconBox;
  rating: Pt & { size: number };
};

export type TableLayout = {
  top: number;
  x: number;
  w: number;
  rows: number[];
  colDivider: number;
  /** EN: left edge of each column's text; AR: right edge. */
  cols: [number, number];
  labelY: number[];
  valueY: number[];
  labelSize: number;
  valueSize: number;
  pill: { size: number; h: number; radius: number };
  pills: Pill[];
};

export type CardLayout = {
  box: Box;
  scroll: boolean;
  title: TextBlock & { w: number };
  author: TextBlock;
  stats: StatsLayout;
  label: TextBlock;
  desc: TextBlock & { w: number };
  table: TableLayout;
  /** Space between the table and the bottom of the padding box. */
  bottom: number;
};

export type RelatedItem = {
  kind: "book" | "article" | "podcast";
  at: Pt;
  meta: Pt;
  heart: Box;
};

/** Which related-books sequence a frame shows (the designs use two). */
export type RelatedList = "primary" | "alt";

export type RelatedRow = {
  /** Row top (book covers); article stacks sit 2.46px higher. */
  y: number;
  /** Inline-start padding: left in English, right in Arabic. */
  start: number;
  /** Gap before each item after the first; the last value repeats. */
  gaps: number[];
  kinds: ("book" | "article")[];
  book: { meta: Pt; heart: Box };
  article: { meta: Pt; heart: Box };
};

export type MetaStyle = { width: number; fontSize?: number; priceColor?: string };

export type RelatedLayout = {
  heading: { y: number; inset: number; size: number; strong: "bold" | "semibold" };
  list: RelatedList;
  meta: MetaStyle;
  /** Desktop places every item; tablet and mobile scroll a single row. */
  items?: RelatedItem[];
  row?: RelatedRow;
};

export type StudentsLayout = {
  box: Box;
  radius: number;
  title: { inset: number; y: number; size: number };
  cards: Pt[];
  card: {
    w: number;
    h: number;
    radius: number;
    thumb: Box & { radius: number };
    mark: Pt & { size: number; w: number; h: number };
    quote: Pt & { w: number; size: number };
    avatar: Box & { size: number };
    name: Pt & { size: number };
    pill: { c: number; y: number; h: number; size: number; radius: number; w?: number };
  };
};

export type DetailLayout = {
  height: number;
  /** `at` holds left edges in English and right edges in Arabic. */
  crumbs: {
    size: number;
    y: number;
    at: [number, number, number];
    chevrons: [Box, Box];
    stroke: number;
    lineY: number;
    lineAlpha: number;
  };
  cover: Box & { spine: [number, number] };
  pager: { box: Box; size: number; padX: number; chevron: IconBox; slash: Pt & { size: number } };
  actions: { heart: IconBox; download: IconBox; share: IconBox };
  card: CardLayout;
  related: RelatedLayout;
  students: StudentsLayout;
};

const DESKTOP_CHROME = {
  cover: { x: 119, y: 78, w: 470.4, h: 714, spine: [53.15, 55.95] as [number, number] },
  pager: {
    box: { x: 119.15, y: 831, w: 62, h: 38 },
    size: 24,
    padX: 16,
    chevron: { x: 150.19, y: 848.05, w: 16.99, h: 8.15, stroke: 1.5 },
    slash: { x: 190.22, y: 835, size: 24 },
  },
  actions: {
    heart: { x: 449.14, y: 839.9, w: 34.13, h: 30.99, stroke: 2 },
    download: { x: 500.26, y: 835.82, w: 34.99, h: 35.06, stroke: 2 },
    share: { x: 552.24, y: 835.82, w: 30.96, h: 35.06, stroke: 2 },
  },
};

const DESKTOP_PILL = { size: 18, h: 45.05, radius: 8 };

const DESKTOP_STUDENT_CARD_EN: StudentsLayout["card"] = {
  w: 586.94,
  h: 326.98,
  radius: 36,
  thumb: { x: 346.89, y: 28.94, w: 203.04, h: 260.11, radius: 36 },
  mark: { x: 44.93, y: 0, size: 48, w: 15.98, h: 57.89 },
  quote: { x: 44.93, y: 79.9, w: 285.98, size: 16 },
  avatar: { x: 44.93, y: 218.11, w: 70.99, h: 70.94, size: 32 },
  name: { x: 128.01, y: 223.82, size: 20 },
  pill: { c: 195.9, y: 252.77, h: 30.99, size: 18, radius: 23 },
};

export const DETAIL_DESKTOP: { en: DetailLayout; ar: DetailLayout } = {
  en: {
    height: 3082,
    crumbs: {
      size: 18,
      y: -17.91,
      at: [40.03, 147.02, 250.99],
      chevrons: [
        { x: 119.95, y: -13.01, w: 6.05, h: 13.05 },
        { x: 224.06, y: -13.01, w: 5.9, h: 13.05 },
      ],
      stroke: 1.5,
      lineY: 18,
      lineAlpha: 0.19,
    },
    ...DESKTOP_CHROME,
    card: {
      box: { x: 674.05, y: 44, w: 694, h: 853 },
      scroll: true,
      title: { top: 48, inset: 45, w: 599, size: 36, lines: 4 },
      author: { top: 252.03, inset: 49.01, size: 24 },
      stats: {
        top: 314,
        x: 49,
        w: 589,
        h: 100,
        dividers: [
          { x: 250, y: 2, h: 99 },
          { x: 433, y: 1, h: 99 },
        ],
        avatars: { xs: [29.01, 49.36, 71.07], y: 22.97, d: 54.25, size: 24 },
        reads: { x: 132.98, y: 35.01, size: 24 },
        book: { x: 274.98, y: 38, w: 22, h: 27.05, stroke: 2 },
        pages: { x: 305.02, y: 36.04, size: 24 },
        like: { x: 472.98, y: 36.97, w: 26.02, h: 23.04, stroke: 2 },
        rating: { x: 503.99, y: 36.04, size: 24 },
      },
      label: { top: 445.99, inset: 49.01, size: 24 },
      desc: { top: 494.95, inset: 49.01, w: 574.98, size: 24, lines: 5 },
      table: {
        top: 683,
        x: 51,
        w: 589,
        rows: [92, 92, 92, 230],
        colDivider: 176,
        cols: [30, 240.98],
        labelY: [11.98, 12.03, 11.97, 12.02],
        valueY: [50.04, 49.98, 50.03],
        labelSize: 24,
        valueSize: 24,
        pill: DESKTOP_PILL,
        pills: [
          { c: 126.5, y: 53.98 },
          { c: 208, y: 107.97 },
          { c: 130, y: 161.97 },
          { c: 315.5, y: 53.98 },
          { c: 454, y: 53.98 },
          { c: 480.5, y: 107.97 },
        ],
      },
      bottom: 48,
    },
    related: {
      heading: { y: 978.11, inset: 118.94, size: 48, strong: "bold" },
      list: "primary",
      meta: { width: 138 },
      items: [
        { kind: "book", at: { x: 119, y: 1080 }, meta: { x: 118.94, y: 1393.96 }, heart: { x: 286.99, y: 1400.08, w: 21.02, h: 18.75 } },
        { kind: "book", at: { x: 375, y: 1080 }, meta: { x: 374.98, y: 1393.96 }, heart: { x: 543.02, y: 1400.08, w: 21.02, h: 18.75 } },
        { kind: "book", at: { x: 631.05, y: 1080 }, meta: { x: 631.01, y: 1393.96 }, heart: { x: 799.06, y: 1400.08, w: 20.88, h: 18.75 } },
        { kind: "podcast", at: { x: 851.95, y: 1052 }, meta: { x: 894.96, y: 1393.96 }, heart: { x: 1068.05, y: 1393.14, w: 21.02, h: 18.75 } },
        { kind: "article", at: { x: 114, y: 1528.54 }, meta: { x: 118.94, y: 1844.88 }, heart: { x: 286.99, y: 1850.99, w: 21.02, h: 19.16 } },
        { kind: "book", at: { x: 375, y: 1531 }, meta: { x: 374.98, y: 1844.88 }, heart: { x: 548.06, y: 1844.06, w: 20.88, h: 18.75 } },
        { kind: "book", at: { x: 631.05, y: 1531 }, meta: { x: 631.01, y: 1844.88 }, heart: { x: 803.95, y: 1844.06, w: 21.02, h: 18.75 } },
        { kind: "book", at: { x: 883.95, y: 1531 }, meta: { x: 884.02, y: 1844.88 }, heart: { x: 1056.96, y: 1844.06, w: 21.02, h: 18.75 } },
        { kind: "book", at: { x: 1127, y: 1531 }, meta: { x: 1126.94, y: 1844.88 }, heart: { x: 1300.03, y: 1853.03, w: 21.02, h: 19.16 } },
      ],
    },
    students: {
      box: { x: 40.03, y: 2021, w: 1359.94, h: 976.85 },
      radius: 55,
      title: { inset: 114.05, y: 2080.12, size: 48 },
      cards: [
        { x: 114.05, y: 2235.05 },
        { x: 731.95, y: 2235.05 },
        { x: 116.06, y: 2601.98 },
        { x: 733.97, y: 2601.98 },
      ],
      card: DESKTOP_STUDENT_CARD_EN,
    },
  },
  ar: {
    height: 3063,
    crumbs: {
      size: 18,
      y: -13.83,
      at: [1399.96, 1304.93, 1201.97],
      chevrons: [
        { x: 1327.97, y: -6.9, w: 6.05, h: 13.05 },
        { x: 1224, y: -6.9, w: 6.05, h: 13.05 },
      ],
      stroke: 1.5,
      lineY: 22,
      lineAlpha: 0.19,
    },
    ...DESKTOP_CHROME,
    card: {
      box: { x: 674.05, y: 44, w: 694, h: 853 },
      scroll: true,
      title: { top: 56.71, inset: 52.72, w: 585.6, size: 36, lines: 3 },
      author: { top: 218.96, inset: 52.72, size: 24 },
      stats: {
        top: 287,
        x: 52,
        w: 589,
        h: 100,
        dividers: [
          { x: 250, y: 2, h: 99 },
          { x: 433, y: 1, h: 99 },
        ],
        avatars: { xs: [126.99, 147.2, 168.8], y: 21.53, d: 53.89, size: 24 },
        reads: { x: 120.01, y: 33.5, size: 24 },
        book: { x: 390.43, y: 36.47, w: 21.87, h: 26.91, stroke: 2 },
        pages: { x: 375.52, y: 34.52, size: 24 },
        like: { x: 469.99, y: 35.45, w: 25.81, h: 22.92, stroke: 2 },
        rating: { x: 500.83, y: 34.52, size: 24 },
      },
      label: { top: 422.97, inset: 53.68, size: 24 },
      desc: { top: 468.82, inset: 52.72, w: 571.66, size: 24, lines: 5 },
      table: {
        top: 658,
        x: 52,
        w: 589,
        rows: [92, 92, 92, 185],
        colDivider: 176,
        cols: [139.89, 546.51],
        labelY: [8.89, 8.41, 8.02, 3.55],
        valueY: [46.67, 46.28, 45.8],
        labelSize: 24,
        valueSize: 24,
        pill: DESKTOP_PILL,
        pills: [
          { c: 280.5, y: 49.4 },
          { c: 115.5, y: 49.4 },
          { c: 345, y: 102.12 },
          { c: 399, y: 49.4 },
          { c: 499, y: 49.4 },
          { c: 487, y: 102.12 },
        ],
      },
      bottom: 48,
    },
    related: {
      heading: { y: 978.11, inset: 118.94, size: 48, strong: "bold" },
      list: "alt",
      meta: { width: 144 },
      items: [
        { kind: "book", at: { x: 116, y: 1083 }, meta: { x: 164.06, y: 1398.04 }, heart: { x: 116.06, y: 1404.15, w: 20.88, h: 18.75 } },
        { kind: "book", at: { x: 375, y: 1083 }, meta: { x: 424.99, y: 1398.04 }, heart: { x: 376.99, y: 1404.15, w: 21.02, h: 18.75 } },
        { kind: "book", at: { x: 623.05, y: 1083 }, meta: { x: 670.94, y: 1398.04 }, heart: { x: 622.94, y: 1404.15, w: 21.02, h: 18.75 } },
        { kind: "podcast", at: { x: 856.95, y: 1052 }, meta: { x: 941.95, y: 1398.04 }, heart: { x: 893.95, y: 1404.15, w: 21.02, h: 18.75 } },
        { kind: "article", at: { x: 114, y: 1528.54 }, meta: { x: 166.94, y: 1848.14 }, heart: { x: 118.94, y: 1853.85, w: 21.02, h: 19.16 } },
        { kind: "book", at: { x: 375, y: 1531 }, meta: { x: 430.03, y: 1844.88 }, heart: { x: 382.03, y: 1850.99, w: 21.02, h: 19.16 } },
        { kind: "book", at: { x: 626.05, y: 1531 }, meta: { x: 679.01, y: 1844.88 }, heart: { x: 631.01, y: 1850.99, w: 21.02, h: 19.16 } },
        { kind: "book", at: { x: 874.95, y: 1531 }, meta: { x: 927.98, y: 1844.88 }, heart: { x: 879.98, y: 1850.99, w: 21.02, h: 19.16 } },
        { kind: "book", at: { x: 1124, y: 1531 }, meta: { x: 1172.06, y: 1844.88 }, heart: { x: 1124.06, y: 1850.99, w: 20.88, h: 19.16 } },
      ],
    },
    students: {
      box: { x: 40.03, y: 1990.83, w: 1359.94, h: 977.26 },
      radius: 55,
      title: { inset: 126, y: 2031.2, size: 55 },
      cards: [
        { x: 735.98, y: 2204.88 },
        { x: 115.06, y: 2204.88 },
        { x: 735.98, y: 2562.02 },
        { x: 115.06, y: 2562.02 },
      ],
      card: {
        w: 590.98,
        h: 326.98,
        radius: 36,
        thumb: { x: 42.05, y: 28.94, w: 204.34, h: 260.11, radius: 36 },
        mark: { x: 544.04, y: 4.07, size: 48, w: 16.13, h: 57.89 },
        quote: { x: 30.96, y: 83.98, w: 288, size: 16 },
        avatar: { x: 488.88, y: 213.22, w: 71.42, h: 70.94, size: 32 },
        name: { x: 112.61, y: 215.26, size: 20 },
        pill: { c: 406.57, y: 247.06, h: 30.99, size: 18, radius: 25 },
      },
    },
  },
};

const TABLET_CHROME = {
  cover: { x: 137, y: 93.5, w: 470.4, h: 714, spine: [53.2, 56] as [number, number] },
  pager: {
    box: { x: 137.2, y: 846.5, w: 62, h: 38 },
    size: 24,
    padX: 16,
    chevron: { x: 168.22, y: 863.51, w: 16.96, h: 7.85, stroke: 1.5 },
    slash: { x: 208.17, y: 850.26, size: 24 },
  },
  actions: {
    heart: { x: 519.01, y: 862.53, w: 22.99, h: 20.12, stroke: 1.5 },
    download: { x: 553.02, y: 859.58, w: 22.99, h: 23.06, stroke: 1.5 },
    share: { x: 587.02, y: 859.58, w: 20.01, h: 23.06, stroke: 1.5 },
  },
};

const TABLET_PILL = { size: 18, h: 44.65, radius: 23 };

export const DETAIL_TABLET: { en: DetailLayout; ar: DetailLayout } = {
  en: {
    height: 3665.07,
    crumbs: {
      size: 18,
      y: -5.52,
      at: [33.03, 140.02, 244.03],
      chevrons: [
        { x: 113.01, y: -0.61, w: 5.95, h: 13.25 },
        { x: 217.02, y: -0.61, w: 5.95, h: 13.25 },
      ],
      stroke: 1.5,
      lineY: 30.5,
      lineAlpha: 0.19,
    },
    ...TABLET_CHROME,
    card: {
      box: { x: 34, y: 940.5, w: 676, h: 1117 },
      scroll: false,
      title: { top: 46.14, inset: 25.01, w: 598.99, size: 32, lines: 3 },
      author: { top: 188.93, inset: 25.01, size: 20 },
      stats: {
        top: 252,
        x: 25,
        w: 622,
        h: 101,
        dividers: [
          { x: 264, y: 2, h: 99 },
          { x: 457, y: 1, h: 99 },
        ],
        avatars: { xs: [36.02, 56.33, 78.05], y: 22.8, d: 54.24, size: 24 },
        reads: { x: 140.03, y: 35.07, size: 24 },
        book: { x: 290.99, y: 38.02, w: 22.02, h: 26.99, stroke: 2 },
        pages: { x: 320.97, y: 36.05, size: 24 },
        like: { x: 505.04, y: 37.03, w: 25.97, h: 23.06, stroke: 2 },
        rating: { x: 535.99, y: 36.05, size: 24 },
      },
      label: { top: 386.19, inset: 25.01, size: 20 },
      desc: { top: 423, inset: 25.01, w: 621.98, size: 20, lines: 4 },
      table: {
        top: 559,
        x: 25,
        w: 622,
        rows: [92, 92, 92, 230],
        colDivider: 186,
        cols: [32, 220.01],
        labelY: [12.19, 11.95, 12.2, 11.96],
        valueY: [49.97, 50.22, 49.98],
        labelSize: 24,
        valueSize: 24,
        pill: TABLET_PILL,
        pills: [
          { c: 133.5, y: 54.16, w: 203 },
          { c: 220, y: 108.14, w: 376 },
          { c: 137.5, y: 162.11, w: 211 },
          { c: 333, y: 54.16, w: 164 },
          { c: 479.5, y: 54.16, w: 99 },
          { c: 507, y: 108.14, w: 168 },
        ],
      },
      bottom: 48,
    },
    related: {
      heading: { y: 2132.46, inset: 61.01, size: 32, strong: "bold" },
      list: "primary",
      meta: { width: 138 },
      row: {
        y: 2215.5,
        start: 61,
        gaps: [59],
        kinds: ["book", "book", "book", "book", "book", "book", "book"],
        book: { meta: { x: 0, y: 314 }, heart: { x: 168, y: 320, w: 21, h: 19 } },
        article: { meta: { x: 4.94, y: 316.46 }, heart: { x: 172.99, y: 322.46, w: 21.02, h: 19.16 } },
      },
    },
    students: {
      box: { x: 6.03, y: 2647.69, w: 731.95, h: 1009.86 },
      radius: 55,
      title: { inset: 61.98, y: 2711.49, size: 40 },
      cards: [
        { x: 61.98, y: 2849.37 },
        { x: 61.98, y: 3228.68 },
      ],
      card: {
        w: 621.02,
        h: 339.07,
        radius: 36,
        thumb: { x: 363.44, y: 34.35, w: 214.94, h: 272.83, radius: 36 },
        mark: { x: 44.04, y: 4.91, size: 48, w: 16.89, h: 58.39 },
        quote: { x: 44.41, y: 74.1, w: 292.99, size: 18 },
        avatar: { x: 44.41, y: 236.03, w: 75.14, h: 71.15, size: 32 },
        name: { x: 132.2, y: 241.92, size: 20 },
        pill: { c: 199.81, y: 272.34, h: 30.91, size: 18, radius: 23 },
      },
    },
  },
  ar: {
    height: 3665.07,
    crumbs: {
      size: 18,
      y: -14.35,
      at: [710, 616.03, 510.97],
      chevrons: [
        { x: 639.02, y: -9.45, w: 5.95, h: 12.76 },
        { x: 535.01, y: -9.45, w: 6.03, h: 12.76 },
      ],
      stroke: 1.5,
      lineY: 21.5,
      lineAlpha: 0.19,
    },
    ...TABLET_CHROME,
    card: {
      box: { x: 34, y: 940.5, w: 676, h: 1083 },
      scroll: false,
      title: { top: 46.14, inset: 48, w: 598.99, size: 32, lines: 3 },
      author: { top: 188.93, inset: 48, size: 20 },
      stats: {
        top: 252,
        x: 25,
        w: 622,
        h: 101,
        dividers: [
          { x: 264, y: 2, h: 99 },
          { x: 457, y: 1, h: 99 },
        ],
        avatars: { xs: [134, 154.31, 176.04], y: 22.8, d: 54.24, size: 24 },
        reads: { x: 125.97, y: 35.07, size: 24 },
        book: { x: 399.98, y: 38.02, w: 22.02, h: 26.99, stroke: 2 },
        pages: { x: 390.02, y: 36.05, size: 24 },
        like: { x: 505.04, y: 37.03, w: 25.97, h: 23.06, stroke: 2 },
        rating: { x: 535.99, y: 36.05, size: 24 },
      },
      label: { top: 386.19, inset: 25.01, size: 20 },
      desc: { top: 423, inset: 25.01, w: 621.98, size: 20, lines: 4 },
      table: {
        top: 559,
        x: 25,
        w: 622,
        rows: [92, 92, 92, 189],
        colDivider: 186,
        cols: [161.97, 590.96],
        labelY: [12.19, 11.95, 12.2, 11.96],
        valueY: [49.97, 50.22, 49.98],
        labelSize: 24,
        valueSize: 24,
        pill: TABLET_PILL,
        pills: [
          { c: 195.5, y: 54.16, w: 203 },
          { c: 317.5, y: 108.14, w: 179 },
          { c: 131.5, y: 108.14, w: 161 },
          { c: 395, y: 54.16, w: 164 },
          { c: 541.5, y: 54.16, w: 99 },
          { c: 507, y: 108.14, w: 168 },
        ],
      },
      bottom: 55,
    },
    related: {
      heading: { y: 2069.65, inset: 59.96, size: 32, strong: "bold" },
      list: "alt",
      meta: { width: 150, priceColor: "#00000099" },
      row: {
        y: 2151.96,
        start: 64,
        gaps: [52.07, 57],
        kinds: ["book", "article", "book", "book", "book", "book", "book"],
        book: { meta: { x: 194.02, y: 314.18 }, heart: { x: 0.03, y: 320.06, w: 21.06, h: 19.14 } },
        article: { meta: { x: 196.03, y: 316.64 }, heart: { x: 1.99, y: 322.52, w: 20.98, h: 19.14 } },
      },
    },
    students: {
      box: { x: 6.03, y: 2601.57, w: 731.95, h: 1009.86 },
      radius: 55,
      title: { inset: 99, y: 2688.42, size: 40 },
      cards: [
        { x: 61.98, y: 2785.58 },
        { x: 59.97, y: 3154.59 },
      ],
      card: {
        w: 621.02,
        h: 339.07,
        radius: 36,
        thumb: { x: 44.04, y: 33.86, w: 215.02, h: 272.83, radius: 36 },
        mark: { x: 560.6, y: 4.91, size: 48, w: 16.96, h: 57.9 },
        quote: { x: 43.01, y: 74.1, w: 242.99, size: 18 },
        avatar: { x: 502.64, y: 236.03, w: 75.07, h: 70.66, size: 32 },
        name: { x: 133.78, y: 241.92, size: 20 },
        pill: { c: 414.93, y: 271.85, h: 30.91, size: 18, radius: 23 },
      },
    },
  },
};

const MOBILE_CHROME = {
  cover: { x: 56, y: 80, w: 281, h: 426.52, spine: [31.78, 33.45] as [number, number] },
  pager: {
    box: { x: 56, y: 529.36, w: 37, h: 23 },
    size: 16,
    padX: 10,
    chevron: { x: 74.98, y: 540.18, w: 10.02, h: 4.25, stroke: 1 },
    slash: { x: 99, y: 532.06, size: 16 },
  },
  actions: {
    heart: { x: 253.01, y: 535.54, w: 20.99, h: 17.77, stroke: 2 },
    download: { x: 283.98, y: 532.45, w: 21.03, h: 20.87, stroke: 2 },
    share: { x: 314.99, y: 532.45, w: 18, h: 20.87, stroke: 2 },
  },
};

const MOBILE_STATS_DIVIDERS = [
  { x: 145, y: 0, h: 66 },
  { x: 251, y: 0, h: 66 },
];

const MOBILE_TABLE = {
  top: 441,
  x: 11,
  w: 334,
  rows: [54.14, 53.1, 53.1, 181],
  colDivider: 100,
  labelY: [7.13, 5.93, 5.77, 5.6],
  valueY: [28, 26.79, 26.63],
  labelSize: 14,
  valueSize: 16,
  pill: { size: 16, h: 25.12, radius: 23 },
};

export const DETAIL_MOBILE: { en: DetailLayout; ar: DetailLayout } = {
  en: {
    height: 2763.12,
    crumbs: {
      size: 14,
      y: -0.01,
      at: [29.99, 101, 170.99],
      chevrons: [
        { x: 83, y: 6.17, w: 4.01, h: 8.89 },
        { x: 152.99, y: 6.17, w: 4.01, h: 8.89 },
      ],
      stroke: 1,
      lineY: 25,
      lineAlpha: 0.12,
    },
    ...MOBILE_CHROME,
    card: {
      box: { x: 17, y: 597, w: 360, h: 823 },
      scroll: false,
      title: { top: 37, inset: 10.99, w: 334.01, size: 20, lines: 4 },
      author: { top: 149.83, inset: 10.99, size: 14 },
      stats: {
        top: 186,
        x: 11,
        w: 334,
        h: 66,
        dividers: MOBILE_STATS_DIVIDERS,
        avatars: { xs: [10.99, 21.76, 33.27], y: 19.86, d: 28.73, size: 14 },
        reads: { x: 71.98, y: 14.84, size: 16, w: 62.02 },
        book: { x: 154.99, y: 24.88, w: 14.03, h: 18.16, stroke: 1.5 },
        pages: { x: 174.01, y: 24.11, size: 16 },
        like: { x: 266.01, y: 24.11, w: 18, h: 15.84, stroke: 1.5 },
        rating: { x: 288.02, y: 24.11, size: 16 },
      },
      label: { top: 273.09, inset: 10.99, size: 14 },
      desc: { top: 300.91, inset: 10.99, w: 321, size: 16, lines: 6 },
      table: {
        ...MOBILE_TABLE,
        cols: [15, 122.99],
        pills: [
          { c: 96, y: 33.81, w: 162 },
          { c: 167, y: 68.59, w: 304 },
          { c: 99.5, y: 102.59, w: 169 },
          { c: 254, y: 33.81, w: 130 },
          { c: 236, y: 102.59, w: 80 },
          { c: 81.5, y: 136.59, w: 133 },
        ],
      },
      bottom: 36.66,
    },
    related: {
      heading: { y: 1469.85, inset: 31.01, size: 24, strong: "semibold" },
      list: "alt",
      meta: { width: 138.02 },
      row: {
        y: 1534,
        start: 30,
        gaps: [40],
        kinds: ["book", "article", "book", "book", "book", "book"],
        book: { meta: { x: -0.01, y: 314.14 }, heart: { x: 172.98, y: 312.98, w: 21.03, h: 18.93 } },
        article: { meta: { x: 5.01, y: 316.6 }, heart: { x: 173.02, y: 322.4, w: 20.99, h: 18.93 } },
      },
    },
    students: {
      box: { x: 6.01, y: 1972.95, w: 382, h: 858.97 },
      radius: 55,
      title: { inset: 35.02, y: 2027.82, size: 36 },
      cards: [
        { x: 29.99, y: 2147.99 },
        { x: 29.99, y: 2471.02 },
      ],
      card: {
        w: 332.01,
        h: 292.89,
        radius: 40,
        thumb: { x: 195.95, y: 42.11, w: 113.73, h: 168.08, radius: 20 },
        mark: { x: 25.42, y: 9.66, size: 40, w: 12.69, h: 32.46 },
        quote: { x: 25.42, y: 49.07, w: 161.76, size: 14 },
        avatar: { x: 25.38, y: 224.88, w: 36.94, h: 36.71, size: 16 },
        name: { x: 71.09, y: 222.18, size: 14 },
        pill: { c: 132.01, y: 239.95, h: 21.25, size: 14, radius: 8, w: 114 },
      },
    },
  },
  ar: {
    height: 2777.03,
    crumbs: {
      size: 14,
      y: 1.15,
      at: [364, 285.99, 208.02],
      chevrons: [
        { x: 307.01, y: 6.94, w: 3.97, h: 8.89 },
        { x: 220.98, y: 6.94, w: 4.01, h: 8.89 },
      ],
      stroke: 1,
      lineY: 26,
      lineAlpha: 0.12,
    },
    ...MOBILE_CHROME,
    card: {
      box: { x: 17, y: 597, w: 360, h: 823 },
      scroll: false,
      title: { top: 37, inset: 16, w: 321, size: 20, lines: 3 },
      author: { top: 125.87, inset: 16, size: 14 },
      stats: {
        top: 186,
        x: 11,
        w: 334,
        h: 66,
        dividers: MOBILE_STATS_DIVIDERS,
        avatars: { xs: [82.99, 93.8, 105.27], y: 19.86, d: 28.73, size: 14 },
        reads: { x: 76, y: 14.84, size: 16, w: 61.98 },
        book: { x: 226.98, y: 24.88, w: 14.03, h: 18.16, stroke: 1.5 },
        pages: { x: 221.99, y: 24.11, size: 16 },
        like: { x: 266.01, y: 24.11, w: 18, h: 15.84, stroke: 1.5 },
        rating: { x: 288.02, y: 24.11, size: 16 },
      },
      label: { top: 273.09, inset: 16, size: 14 },
      desc: { top: 300.91, inset: 16, w: 321, size: 16, lines: 6 },
      table: {
        ...MOBILE_TABLE,
        cols: [84.01, 318.01],
        pills: [
          { c: 103, y: 33.81, w: 162 },
          { c: 167, y: 68.59, w: 304 },
          { c: 147.5, y: 102.59, w: 169 },
          { c: 254, y: 33.81, w: 130 },
          { c: 279, y: 102.59, w: 80 },
          { c: 252.5, y: 136.59, w: 133 },
        ],
      },
      bottom: 36.66,
    },
    related: {
      heading: { y: 1469.85, inset: 29.99, size: 24, strong: "semibold" },
      list: "alt",
      meta: { width: 138, fontSize: 16, priceColor: "#787878" },
      row: {
        y: 1525,
        start: 29,
        gaps: [40],
        kinds: ["article", "book", "book", "book", "book", "book"],
        book: { meta: { x: 194, y: 314 }, heart: { x: 11, y: 321, w: 17, h: 15 } },
        article: { meta: { x: 198, y: 321.5 }, heart: { x: 15, y: 328, w: 17, h: 15 } },
      },
    },
    students: {
      box: { x: 0, y: 1969.08, w: 393, h: 858.97 },
      radius: 55,
      title: { inset: 29, y: 2037.09, size: 36 },
      cards: [
        { x: 35.02, y: 2122.1 },
        { x: 35.02, y: 2445.13 },
      ],
      card: {
        w: 326.98,
        h: 292.89,
        radius: 36,
        thumb: { x: 23.97, y: 41.73, w: 112, h: 168.08, radius: 20 },
        mark: { x: 292, y: 8.88, size: 40, w: 12.5, h: 32.46 },
        quote: { x: 23.67, y: 71.87, w: 159.32, size: 14 },
        avatar: { x: 268.97, y: 224.88, w: 36.39, h: 36.32, size: 16 },
        name: { x: 67.99, y: 219.86, size: 14 },
        pill: { c: 204.98, y: 239.95, h: 20.87, size: 14, radius: 23, w: 114 },
      },
    },
  },
};
