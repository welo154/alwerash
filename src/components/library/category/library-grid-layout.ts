/**
 * Slot geometry copied from the Figma frames (main-relative px). Rows past the designed ones
 * repeat the last designed row one `pitch` further down.
 */
/** A single number applies to every column; an array gives one value per column. */
type PerColumn = number | number[];

export type GridRow = {
  y: PerColumn;
  coverX: number[];
  titleX: number[];
  titleY: PerColumn;
  heartX: number[];
  heartY: PerColumn;
};

export type GridSpec = { cols: number; pitch: number; rows: GridRow[] };

export type GridSlot = {
  cover: { x: number; y: number };
  title: { x: number; y: number };
  heart: { x: number; y: number };
};

function at(value: PerColumn, col: number) {
  return Array.isArray(value) ? value[col] : value;
}

export function gridSlot(spec: GridSpec, index: number): GridSlot {
  const rowIndex = Math.floor(index / spec.cols);
  const col = index % spec.cols;
  const row = spec.rows[Math.min(rowIndex, spec.rows.length - 1)];
  const dy = Math.max(0, rowIndex - (spec.rows.length - 1)) * spec.pitch;
  return {
    cover: { x: row.coverX[col], y: at(row.y, col) + dy },
    title: { x: row.titleX[col], y: at(row.titleY, col) + dy },
    heart: { x: row.heartX[col], y: at(row.heartY, col) + dy },
  };
}

/** Designed height plus one pitch per row beyond the designed rows. */
export function gridHeight(spec: GridSpec, count: number, designedHeight: number) {
  const rows = Math.ceil(count / spec.cols);
  return designedHeight + Math.max(0, rows - spec.rows.length) * spec.pitch;
}

const D_EN_ROW1 = [424, 674.05, 923.95, 1173.95];
const D_EN_ROWS = [419, 669.05, 918.95, 1169];
const D_EN_HEARTS = [591.98, 841.97, 1091.95, 1341.94];

export const BOOKS_GRID_DESKTOP: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 4,
    pitch: 430,
    rows: [
      { y: 107, coverX: D_EN_ROW1, titleX: D_EN_ROW1, titleY: 421.14, heartX: D_EN_HEARTS, heartY: 427.12 },
      { y: 537, coverX: D_EN_ROWS, titleX: D_EN_ROWS, titleY: 850.92, heartX: D_EN_HEARTS, heartY: 850.07 },
      { y: 967, coverX: D_EN_ROWS, titleX: D_EN_ROWS, titleY: 1280.99, heartX: D_EN_HEARTS, heartY: 1284.12 },
      {
        y: 1397,
        coverX: D_EN_ROWS,
        titleX: D_EN_ROWS,
        titleY: 1711.05,
        heartX: D_EN_HEARTS,
        heartY: [1719.03, 1719.03, 1715.89, 1719.03],
      },
    ],
  },
  ar: {
    cols: 4,
    pitch: 430,
    rows: [109, 539, 969, 1399].map((y, index) => ({
      y,
      coverX: index === 0 ? [87, 337.05, 586.95, 836.95] : [82, 332.05, 581.95, 831.95],
      // Figma's 138px box shifted 6px toward the heart: browsers set these titles a hair wider.
      titleX: [136.99, 384.96, 634.94, 886.94],
      titleY: [423.13, 852.91, 1282.98, 1713.05][index],
      heartX: [88.99, 336.96, 586.94, 838.94],
      heartY: [429.12, 858.9, 1288.97, 1719.03][index],
    })),
  },
};

const T_ROW1 = [65.45, 287.91, 510.37];
const T_ROWS = [61, 283.46, 505.92];

export const BOOKS_GRID_TABLET: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 3,
    pitch: 382.64,
    rows: [
      { y: 178.5, coverX: T_ROW1, titleX: [65.99, 288, 510.01], titleY: 457.37, heartX: [215.02, 437.99, 660], heartY: 463.25 },
      ...[561.13, 943.77, 1326.4].map((y, index) => ({
        y,
        coverX: T_ROWS,
        titleX: [61.01, 283.02, 505.99],
        titleY: [841.26, 1223.39, 1605.53][index],
        heartX: [215.02, 437.99, 660],
        heartY: index === 2 ? [1612.3, 1612.3, 1610.53] : [840.38, 1226.34][index],
      })),
    ],
  },
  ar: {
    cols: 3,
    pitch: 382.64,
    rows: [178.5, 561.13, 943.77, 1326.4].map((y, index) => ({
      y,
      coverX: index === 0 ? T_ROW1 : T_ROWS,
      titleX: index < 2 ? [95.98, 317.99, 540] : [90.99, 313, 535.01],
      titleY: [457.37, 840.38, 1223.39, 1606.41][index],
      heartX: index < 2 ? [65.99, 288, 510.01] : [61.01, 283.02, 505.03],
      heartY: [463.55, 846.56, 1229.58, 1612.59][index],
    })),
  },
};

export const BOOKS_GRID_MOBILE: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 1,
    pitch: 450,
    rows: [175, 625, 1075, 1525].map((y, index) => ({
      y,
      coverX: [index === 0 ? 102 : 97],
      titleX: [index === 0 ? 101.98 : 96.99],
      titleY: y + (index === 0 ? 313.97 : 313.91),
      heartX: [269.99],
      heartY: [495.13, 938.03, 1392.09, 1847.03][index],
    })),
  },
  ar: {
    cols: 1,
    pitch: 450,
    rows: [174, 625, 1075, 1525].map((y, index) => ({
      y,
      coverX: [index === 0 ? 102 : 97],
      titleX: [152.99],
      titleY: [490.14, 938.03, 1392.09, 1849.09][index],
      heartX: [108],
      heartY: [496.6, 944.49, 1398.56, 1855.55][index],
    })),
  },
};

/** Desktop order is the Figma grid; smaller frames show a subset first, then the rest. */
export const BOOKS_ORDER_DESKTOP = [
  "secret-lives-of-color",
  "editing-by-design",
  "design-dk",
  "interior-design-handbook",
  "work",
  "kafka-dream",
  "blue-day-film",
  "green-portrait",
  "korean-toc",
  "selfhood",
  "futurism",
  "doodle-school",
  "mid-century-modern",
  "louis-vuitton",
  "pink-ovals",
];

/** Figma tablet/mobile show a designed subset — do not append the rest of the desktop catalogue. */
export const BOOKS_ORDER_TABLET = [
  "secret-lives-of-color",
  "editing-by-design",
  "design-dk",
  "work",
  "kafka-dream",
  "blue-day-film",
  "korean-toc",
  "selfhood",
  "futurism",
  "mid-century-modern",
  "louis-vuitton",
  "pink-ovals",
] as const;

export const BOOKS_ORDER_MOBILE = [
  "secret-lives-of-color",
  "work",
  "korean-toc",
  "mid-century-modern",
] as const;

/* Articles: `coverX`/`y` place the article stack (green card + cover + clip). */

export const ARTICLES_GRID_DESKTOP: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 4,
    pitch: 430,
    rows: [104.54, 534.54, 964.54, 1394.54].map((y, index) => ({
      y,
      coverX: index === 0 ? [419, 669.05, 918.95, 1169] : [414, 664.05, 913.95, 1164],
      titleX: index === 0 ? [423.94, 674.06, 924.05, 1174.03] : [419.04, 669.02, 919.01, 1168.99],
      titleY: [421, 850.96, 1280.93, 1710.89][index],
      heartX: index === 0 ? [591.98, 841.97, 1091.95, 1341.94] : [586.94, 837.07, 1087.06, 1337.04],
      heartY: [427, 856.96, 1286.92, 1716.88][index],
    })),
  },
  ar: {
    cols: 4,
    pitch: 430,
    rows: [106.54, 536.54, 966.54, 1396.54].map((y, index) => ({
      y,
      coverX: index === 0 ? [67, 317.05, 566.95, 817] : [62, 312.05, 561.95, 812],
      titleX: [128.01, 375.98, 625.97, 877.97],
      titleY: [423, 852.96, 1282.92, 1712.89][index],
      heartX: [80.06, 328.03, 578.02, 830.02],
      heartY: [428.99, 858.96, 1288.92, 1718.88][index],
    })),
  },
};

const T_ART_Y = [177.52, 558.18, 938.83, 1319.49];

export const ARTICLES_GRID_TABLET: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 3,
    pitch: 380.66,
    rows: T_ART_Y.map((y, index) => ({
      y,
      coverX: index === 0 ? [61.43, 282.74, 504.05] : [57, 278.31, 499.62],
      titleX: index === 0 ? [65.99, 287.04, 508] : [61.01, 283.02, 503.99],
      titleY: [457.37, 838.32, 1219.27, 1599.34][index],
      heartX: index === 0 ? [215.02, 435.98, 657.03] : [210.03, 431, 653.01],
      heartY: [463.25, 843.32, 1224.28, 1605.23][index],
    })),
  },
  ar: {
    cols: 3,
    pitch: 380.66,
    rows: T_ART_Y.map((y, index) => ({
      y,
      coverX: index === 0 ? [61.43, 282.74, 504.05] : [57, 278.31, 499.62],
      titleX: [86, 319.02, 530.02],
      titleY: [457.37, 844.5, 1225.46, 1606.41][index],
      heartX: [63.98, 297, 508],
      heartY: [463.55, 850.39, 1231.64, 1612.59][index],
    })),
  },
};

const M_ART_Y = [172.54, 619.54, 1066.54, 1513.54];

export const ARTICLES_GRID_MOBILE: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 1,
    pitch: 447,
    rows: M_ART_Y.map((y, index) => ({
      y,
      coverX: [index === 0 ? 97 : 92],
      titleX: [index === 0 ? 101.98 : 96.99],
      titleY: [488.97, 935.98, 1382.99, 1830][index],
      heartX: [index === 0 ? 269.99 : 265],
      heartY: [495.13, 942.15, 1388.86, 1835.87][index],
    })),
  },
  ar: {
    cols: 1,
    pitch: 447,
    rows: M_ART_Y.map((y, index) => ({
      y,
      coverX: [index === 0 ? 97 : 92],
      titleX: [152.99],
      titleY: [490.14, 936.86, 1383.87, 1830.88][index],
      heartX: [108],
      heartY: [496.6, 943.61, 1390.63, 1837.64][index],
    })),
  },
};

/* Podcasts: `coverX`/`y` place the speech-bubble card. */

export const PODCASTS_GRID_DESKTOP: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 2,
    pitch: 418,
    rows: [101, 519, 937].map((y, index) => ({
      y,
      coverX: [399, 888.95],
      titleX: [442.08, 931.97],
      titleY: [442.97, 860.91, 1279.1][index],
      heartX: [615.02, 1105.06],
      heartY: [442.01, 859.96, 1277.91][index],
    })),
  },
  ar: {
    cols: 2,
    pitch: 422,
    rows: [90, 507, 929].map((y, index) => ({
      y: [y, y + 6],
      coverX: [51, 540.95],
      titleX: [135.93, 625.97],
      titleY: [[436.03, 442.01], [853.02, 859], [1275.04, 1281.01]][index],
      heartX: [87.98, 578.02],
      heartY: [[442.01, 447.99], [859, 864.98], [1281.01, 1286.99]][index],
    })),
  },
};

export const PODCASTS_GRID_TABLET: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 2,
    pitch: 380,
    rows: [145.5, 525.5, 904.5].map((y, index) => ({
      y,
      coverX: [34, 367],
      titleX: [83.03, 415.97],
      titleY: [449.45, 829.61, 1208.5][index],
      heartX: [290.01, 623.03],
      heartY: [457.55, 837.45, 1216.6][index],
    })),
  },
  ar: {
    cols: 2,
    pitch: 381,
    rows: [145.5, 525.5, 906.5].map((y, index) => ({
      y,
      coverX: index === 2 ? [35, 368] : [34, 367],
      titleX: index === 2 ? [171.04, 504.05] : [169.99, 503.01],
      titleY: [449.45, 829.61, 1210.52][index],
      heartX: index === 2 ? [86.97, 419.99] : [86.01, 419.02],
      heartY: [455.53, 835.43, 1216.6][index],
    })),
  },
};

const M_POD_Y = [152, 532, 912, 1292];

export const PODCASTS_GRID_MOBILE: Record<"en" | "ar", GridSpec> = {
  en: {
    cols: 1,
    pitch: 380,
    rows: M_POD_Y.map((y, index) => ({
      y,
      coverX: [index === 3 ? 30 : 25],
      titleX: [index === 3 ? 78.99 : 74],
      titleY: [456.09, 835.97, 1216.12, 1596.01][index],
      heartX: [index === 3 ? 285.99 : 281],
      heartY: [464.13, 844.01, 1223.89, 1604.04][index],
    })),
  },
  ar: {
    cols: 1,
    pitch: 380,
    rows: M_POD_Y.map((y, index) => ({
      y,
      coverX: [index === 0 ? 27 : 26],
      titleX: [index === 0 ? 182 : 181.02],
      titleY: [456.09, 835.97, 1216.12, 1596.01][index],
      heartX: [index === 0 ? 78.99 : 78.01],
      heartY: [462.52, 842.4, 1222.55, 1602.44][index],
    })),
  },
};
