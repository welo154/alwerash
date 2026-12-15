export const booksCopy = {
  en: {
    title: "BOOKS",
    popular: "Popular",
    courses: "Courses",
    categories: "Categories",
    software: "Software",
    sidebar: ["COURSES", "CATEGORIES", "AREAS", "SOFTWARE"] as const,
  },
  ar: {
    title: "الكتب",
    titleMobile: "كتب",
    popular: "شائع",
    courses: "الدورات",
    categories: "الفئات",
    software: "البرمجيات",
    sidebar: ["الدورات", "الفئات", "المجالات", "البرمجيات"] as const,
  },
} as const;

/** Desktop Figma order (4×4 with a short last row). */
export const DESKTOP_BOOK_IDS = [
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
] as const;

/** Tablet drops the 4th column of the first three desktop rows. */
export const TABLET_BOOK_IDS = [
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

/** Mobile shows one book from each desktop row. */
export const MOBILE_BOOK_IDS = [
  "secret-lives-of-color",
  "work",
  "korean-toc",
  "mid-century-modern",
] as const;

/** Cover top-left in main coordinates (Figma − header offset). */
export type BookSlot = {
  id: string;
  x: number;
  y: number;
  titleX: number;
  titleY: number;
  heartX: number;
  heartY: number;
};

function desktopSlots(arabic: boolean): BookSlot[] {
  // Cover tops: EN 257/687/1117/1547, AR +2 → main = Figma − 150
  const rows = arabic ? [109, 539, 969, 1399] : [107, 537, 967, 1397];
  const xsRow1 = arabic ? [87, 337, 587, 837] : [424, 674, 924, 1174];
  const xsRest = arabic ? [82, 332, 582, 832] : [419, 669, 919, 1169];

  const slots: BookSlot[] = [];
  let i = 0;
  for (let r = 0; r < 4; r++) {
    const xs = r === 0 ? xsRow1 : xsRest;
    const y = rows[r];
    const count = r === 3 ? 3 : 4;
    for (let c = 0; c < count; c++) {
      const x = xs[c];
      const id = DESKTOP_BOOK_IDS[i++];
      slots.push(
        arabic
          ? { id, x, y, titleX: x + 56, titleY: y + 314.13, heartX: x + 2, heartY: y + 320.12 }
          : { id, x, y, titleX: x, titleY: y + 314.14, heartX: x + 168, heartY: y + 320.12 }
      );
    }
  }
  return slots;
}

export const desktopBookSlots = {
  en: desktopSlots(false),
  ar: desktopSlots(true),
};

/** Tablet cover 172.63×262.03; main = Figma − 138.5 */
export function tabletBookSlots(arabic: boolean): BookSlot[] {
  // Nudged −4px so covers land on the page-aligned Figma tops after the compact header.
  const tops = [174.5, 557.13, 939.77, 1322.4];
  const xs = [61, 283.46, 505.92];
  const xsRow1 = [65.45, 287.91, 510.37];
  const slots: BookSlot[] = [];
  let i = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const x = (r === 0 ? xsRow1 : xs)[c];
      const y = tops[r];
      const id = TABLET_BOOK_IDS[i++];
      slots.push(
        arabic
          ? { id, x, y, titleX: x + 30, titleY: y + 278.87, heartX: x, heartY: y + 285.05 }
          : { id, x, y, titleX: x, titleY: y + 278.87, heartX: x + 154, heartY: y + 284.75 }
      );
    }
  }
  return slots;
}

/** Mobile cover 194×294.464; main = Figma − 114 */
export function mobileBookSlots(arabic: boolean): BookSlot[] {
  const tops = [175, 625, 1075, 1525];
  return MOBILE_BOOK_IDS.map((id, i) => {
    const coverX = i === 0 ? 102 : 97;
    const y = tops[i];
    return arabic
      ? { id, x: coverX, y, titleX: coverX + 56, titleY: y + 315.14, heartX: coverX + 11, heartY: y + 321.6 }
      : { id, x: coverX, y, titleX: coverX, titleY: y + 313.97, heartX: coverX + 168, heartY: y + 320.13 };
  });
}
