export type Locale = "en" | "ar";

export const homeCopy = {
  en: {
    titleLead: "WELCOME TO THE ",
    titleEm: "LIBRARY SECTION",
    bodyDesktop:
      "Explore thousands of online material in design, typography, illustration, photography, and more.",
    bodyMobile:
      "Explore thousands of online classes in design, typography, illustration, photography, and more. Taught by industry professionals.",
    all: "ALL",
  },
  ar: {
    titleDesktop: "مرحبًا بك في قسم المكتبة",
    titleLead: "مرحبًا بكم في قسم ",
    titleEmTablet: "المكتبــة",
    titleEmMobile: "المكتبة",
    bodyDesktop: "استكشف آلاف المواد عبر الإنترنت في التصميم، والطباعة، والرسم، والتصوير، والمزيد.",
    bodyTablet:
      "استكشف آلاف المواد عبر الإنترنت في التصميم، والطباعة، والرسم التوضيحي، والتصوير الفوتوغرافي، والمزيد.",
    bodyMobile:
      "استكشف الآلاف من الدروس عبر الإنترنت في التصميم، والطباعة، والرسم، والتصوير الفوتوغرافي، والمزيد. تُدرس بواسطة محترفين في الصناعة.",
    all: "الكل",
  },
} as const;

export type CategoryKey = "books" | "articles" | "podcasts" | "references";

export const categoryHref: Record<CategoryKey, string> = {
  books: "/library/categories/book-section",
  articles: "/library/categories/articles-section",
  podcasts: "/library/categories/podcasts-section",
  references: "/library/categories/references-materials",
};

export const categoryOrder: CategoryKey[] = ["books", "articles", "podcasts", "references"];

/** Artwork cut from the 2x Figma render; positions are relative to the card. */
export const categoryArt: Record<
  CategoryKey,
  { src: string; desktop: { x: number; y: number; w: number; h: number }; mobile: { x: number; y: number; w: number; h: number } }
> = {
  books: {
    src: "/library/home/category-books.webp",
    desktop: { x: 346, y: 43, w: 180, h: 267 },
    mobile: { x: 79.8, y: 253.8, w: 165.6, h: 245.6 },
  },
  articles: {
    src: "/library/home/category-articles.webp",
    desktop: { x: 337, y: 33, w: 210, h: 307 },
    mobile: { x: 67.2, y: 247, w: 189, h: 276.3 },
  },
  podcasts: {
    src: "/library/home/category-podcasts.webp",
    desktop: { x: 331, y: 43.2, w: 205, h: 283 },
    mobile: { x: 66.2, y: 247.1, w: 191.7, h: 264.6 },
  },
  references: {
    src: "/library/home/category-references.webp",
    desktop: { x: 333, y: 51.2, w: 196, h: 242 },
    mobile: { x: 61.5, y: 257.5, w: 185.9, h: 229.6 },
  },
};

type CardText = {
  label: string[];
  labelX: number;
  labelY: number;
  iconX: number;
  iconY: number;
};

/** Desktop + tablet card copy (584×347 cards). Icons point up-right. */
export const wideCardText: Record<"en" | "arDesktop" | "arTablet", Record<CategoryKey, CardText>> = {
  en: {
    books: { label: ["BOOKS"], labelX: 40, labelY: 253, iconX: 162, iconY: 266 },
    articles: { label: ["ARTICLES"], labelX: 40, labelY: 253, iconX: 198, iconY: 266 },
    podcasts: { label: ["PODCASTS"], labelX: 40, labelY: 251, iconX: 219, iconY: 264 },
    references: { label: ["REFERENCES &", "MATERIALS"], labelX: 40, labelY: 212, iconX: 226, iconY: 266 },
  },
  arDesktop: {
    books: { label: ["كتب"], labelX: 40, labelY: 253, iconX: 105, iconY: 266 },
    articles: { label: ["مقالات"], labelX: 40, labelY: 253, iconX: 137, iconY: 266 },
    podcasts: { label: ["بودكاستات"], labelX: 40, labelY: 251, iconX: 185, iconY: 264 },
    references: { label: ["المراجع والمواد"], labelX: 40, labelY: 244, iconX: 197, iconY: 224 },
  },
  arTablet: {
    books: { label: ["الكتــب"], labelX: 84, labelY: 253, iconX: 51, iconY: 266 },
    articles: { label: ["المقالات"], labelX: 84, labelY: 253, iconX: 51, iconY: 266 },
    podcasts: { label: ["البودكاست"], labelX: 84, labelY: 251, iconX: 51, iconY: 264 },
    references: { label: ["المراجع والمواد"], labelX: 84, labelY: 253, iconX: 51, iconY: 266 },
  },
};

/** Mobile card copy (315×519 cards). EN icons point down-right, AR down-left. */
export const mobileCardText: Record<Locale, Record<CategoryKey, CardText & { allX: number }>> = {
  en: {
    books: { label: ["BOOKS"], labelX: 42, labelY: 152, iconX: 164, iconY: 165, allX: 42 },
    articles: { label: ["ARTICLES"], labelX: 42, labelY: 152, iconX: 198, iconY: 165, allX: 42 },
    podcasts: { label: ["PODCASTS"], labelX: 42, labelY: 152, iconX: 217, iconY: 165, allX: 42 },
    references: { label: ["REFERENCES &", "MATERIALS"], labelX: 42, labelY: 125, iconX: 223, iconY: 179, allX: 42 },
  },
  ar: {
    books: { label: ["كتب"], labelX: 222, labelY: 152, iconX: 185, iconY: 165, allX: 213 },
    articles: { label: ["مقالات"], labelX: 186, labelY: 152, iconX: 149, iconY: 165, allX: 213 },
    podcasts: { label: ["بودكاستات"], labelX: 145, labelY: 152, iconX: 109, iconY: 165, allX: 213 },
    references: { label: ["المراجع والمواد"], labelX: 93, labelY: 154, iconX: 51, iconY: 167, allX: 213 },
  },
};

export type HomeTag = { label: string; query: string; featured?: boolean; width?: number };
export type TagRow = { offset: number; gap: number; reverse?: boolean; duration: number; tags: HomeTag[] };

const en = (label: string, featured = false): HomeTag => ({ label, query: label.toLowerCase(), featured });
const ar = (label: string, query: string, width?: number, featured = false): HomeTag => ({
  label,
  query,
  width,
  featured,
});

const EN_ROW_1 = [
  en("PRODUCTIVITY"),
  en("FEATURED", true),
  en("DRAWING & PAINTING"),
  en("ANIMATION"),
  en("UI/UX DESIGN"),
  en("CREATIVE WRITING"),
  en("MARKETING"),
];
const EN_ROW_2 = [
  en("VIDEOGRAPHY"),
  en("DIGITAL ILLUSTRATION"),
  en("FILM & VIDEO"),
  en("CRAFTS"),
  en("GRAPHIC DESIGN"),
  en("TYPOGRAPHY"),
  en("PRODUCTIVITY"),
];

export const homeTags: Record<"desktop" | "tablet" | "mobile", Record<Locale, [TagRow, TagRow]>> = {
  desktop: {
    en: [
      { offset: -88.5, gap: 26.4, duration: 70, tags: EN_ROW_1 },
      { offset: -85.5, gap: 29.5, duration: 76, reverse: true, tags: EN_ROW_2 },
    ],
    ar: [
      {
        offset: 5,
        gap: 16,
        duration: 70,
        reverse: true,
        tags: [
          ar("الإنتــاجيـة", "productivity", 160),
          ar("كتابــة إبداعيـــة", "creative writing", 200),
          ar("رسـم وطـلاء", "drawing & painting", 160),
          ar("رسوم متحركة", "animation", 180),
          ar("تصميم واجهة وتجربة المستخدم", "ui/ux design", 350),
          ar("مميــــز", "featured", 160, true),
          ar("تسويــق", "marketing", 140),
        ],
      },
      {
        offset: 80,
        gap: 16,
        duration: 76,
        tags: [
          ar("تصوير الفيديو", "videography", 180),
          ar("رسم رقمــي", "digital illustration", 170),
          ar("فيلم وفيديـو", "film & video", 170),
          ar("حرف يدويـــة", "crafts", 170),
          ar("تصميم جرافيكـــي", "graphic design", 230),
          ar("طباعـــة", "typography", 140),
          ar("إنتاجيـــة", "productivity", 140),
          ar("تصوير فوتوغرافي", "photography", 200),
        ],
      },
    ],
  },
  tablet: {
    en: [
      { offset: -171, gap: 18.5, duration: 60, tags: EN_ROW_1 },
      { offset: -168, gap: 18.5, duration: 66, reverse: true, tags: EN_ROW_2 },
    ],
    ar: [
      {
        offset: -297,
        gap: 23,
        duration: 60,
        reverse: true,
        tags: [
          ar("الإنتاجية", "productivity", 207),
          ar("الرسم والتلوين", "drawing & painting", 246),
          ar("الرسوم المتحركة", "animation", 192),
          ar("المميز", "featured", 153, true),
          ar("تصميم واجهة المستخدم وتجربة المستخدم", "ui/ux design"),
        ],
      },
      {
        offset: -294,
        gap: 25,
        duration: 66,
        tags: [
          ar("تصوير الفيديو", "videography", 204),
          ar("الرسم الرقمي", "digital illustration", 246),
          ar("السينما والفيديو", "film & video", 182),
          ar("الحرف اليدوية", "crafts", 166),
          ar("تصميم الجرافيك", "graphic design", 231),
        ],
      },
    ],
  },
  mobile: {
    en: [
      {
        offset: 30,
        gap: 9,
        duration: 26,
        tags: [
          { ...en("FEATURED", true), width: 114 },
          { ...en("DRAWING & PAINTING"), width: 203 },
          { ...en("ANIMATION"), width: 135 },
        ],
      },
      {
        offset: 30,
        gap: 9,
        duration: 30,
        reverse: true,
        tags: [
          { ...en("LETTERING"), width: 131 },
          { ...en("GRAPHIC DESIGN"), width: 166 },
          { ...en("CRAFTS"), width: 97 },
          { ...en("ANIMATION"), width: 135 },
        ],
      },
    ],
    ar: [
      {
        offset: 31,
        gap: 9,
        duration: 26,
        reverse: true,
        tags: [
          ar("الرسم والتلوين", "drawing & painting", 203),
          ar("مميز", "featured", 114, true),
          ar("الرسوم المتحركة", "animation", 135),
        ],
      },
      {
        offset: 31,
        gap: 9,
        duration: 30,
        tags: [
          ar("الخط", "lettering", 131),
          ar("تصميم الجرافيك", "graphic design", 166),
          ar("الحرف اليدوية", "crafts", 97),
          ar("الرسوم المتحركة", "animation", 128),
        ],
      },
    ],
  },
};

export type GridItem =
  | { kind: "book"; id: string; x: number; top: number }
  | { kind: "podcast"; x: number; top: number }
  | { kind: "article"; x: number; top: number };

type Meta = { titleX: number; titleY: number; heartX: number; heartY: number };

/** Desktop grid in page coordinates (Figma y − 150). */
export const desktopGrid: { item: GridItem; en: Meta; ar: Meta }[] = [
  { item: { kind: "book", id: "secret-lives-of-color", x: 124, top: 1842 }, en: { titleX: 124, titleY: 2156, heartX: 292, heartY: 2162 }, ar: { titleX: 178, titleY: 2156, heartX: 124, heartY: 2162 } },
  { item: { kind: "book", id: "editing-by-design", x: 374, top: 1842 }, en: { titleX: 374, titleY: 2156, heartX: 542, heartY: 2162 }, ar: { titleX: 430, titleY: 2156, heartX: 376, heartY: 2162 } },
  { item: { kind: "book", id: "design-dk", x: 624, top: 1842 }, en: { titleX: 624, titleY: 2156, heartX: 792, heartY: 2162 }, ar: { titleX: 678, titleY: 2156, heartX: 624, heartY: 2162 } },
  { item: { kind: "book", id: "interior-design-handbook", x: 874, top: 1842 }, en: { titleX: 874, titleY: 2156, heartX: 1042, heartY: 2162 }, ar: { titleX: 927, titleY: 2156, heartX: 872.9, heartY: 2162 } },
  { item: { kind: "book", id: "green-portrait", x: 1124, top: 1838 }, en: { titleX: 1124, titleY: 2152, heartX: 1297, heartY: 2151.2 }, ar: { titleX: 1180, titleY: 2156, heartX: 1125.9, heartY: 2162 } },
  { item: { kind: "book", id: "work", x: 119, top: 2272 }, en: { titleX: 119, titleY: 2586, heartX: 292, heartY: 2584.85 }, ar: { titleX: 173, titleY: 2587, heartX: 118.9, heartY: 2593.1 } },
  { item: { kind: "book", id: "kafka-dream", x: 369, top: 2272 }, en: { titleX: 369, titleY: 2586, heartX: 542, heartY: 2584.85 }, ar: { titleX: 425, titleY: 2587, heartX: 370.9, heartY: 2593.1 } },
  { item: { kind: "book", id: "blue-day-film", x: 619, top: 2272 }, en: { titleX: 619, titleY: 2586, heartX: 792, heartY: 2584.85 }, ar: { titleX: 673, titleY: 2587, heartX: 619.1, heartY: 2593.1 } },
  { item: { kind: "podcast", x: 831, top: 2241 }, en: { titleX: 874, titleY: 2582, heartX: 1047, heartY: 2581.1 }, ar: { titleX: 922, titleY: 2587, heartX: 868, heartY: 2593.1 } },
  { item: { kind: "book", id: "korean-toc", x: 119, top: 2702 }, en: { titleX: 119, titleY: 3016, heartX: 292, heartY: 3018.9 }, ar: { titleX: 173, titleY: 3016, heartX: 118.9, heartY: 3021.8 } },
  { item: { kind: "book", id: "selfhood", x: 369, top: 2702 }, en: { titleX: 369, titleY: 3016, heartX: 542, heartY: 3018.9 }, ar: { titleX: 425, titleY: 3016, heartX: 370.9, heartY: 3021.8 } },
  { item: { kind: "book", id: "futurism", x: 619, top: 2702 }, en: { titleX: 619, titleY: 3016, heartX: 792, heartY: 3018.9 }, ar: { titleX: 673, titleY: 3016, heartX: 619.1, heartY: 3021.8 } },
  { item: { kind: "book", id: "doodle-school", x: 869, top: 2702 }, en: { titleX: 869, titleY: 3016, heartX: 1042, heartY: 3018.9 }, ar: { titleX: 922, titleY: 3016, heartX: 868, heartY: 3021.8 } },
  { item: { kind: "article", x: 1110, top: 2699.54 }, en: { titleX: 1115, titleY: 3016, heartX: 1283, heartY: 3022 }, ar: { titleX: 1175, titleY: 3016, heartX: 1121, heartY: 3021.8 } },
];

export const podcastItemTitle = "Design Conversations";
export const articleItemTitle = "Visual Culture";

/** Books shown in the tablet and mobile rows. */
export const rowBookIds = ["secret-lives-of-color", "editing-by-design", "design-dk", "interior-design-handbook", "green-portrait"];
