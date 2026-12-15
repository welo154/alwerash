export type LibraryCategoryId = "books" | "articles" | "podcasts" | "references";
export type LibraryNavSectionId = "courses" | "categories" | "areas" | "software";

type Copy = { en: string; ar: string };
export type LibraryNavItem = { key: string; label: Copy; href: string };
export type LibraryNavSection = { id: LibraryNavSectionId; heading: Copy; pill: Copy; items: LibraryNavItem[] };

const COURSE_FILTERS: Copy[] = [
  { en: "All Courses", ar: "كل الدورات" },
  { en: "Deep Dive", ar: "التعمق" },
  { en: "Basics", ar: "الأساسيات" },
  { en: "Popular Classes", ar: "الدورات الشائعة" },
];

const search = (query: string) => `/library/search?q=${encodeURIComponent(query)}`;

export const LIBRARY_CATEGORY_HREF: Record<LibraryCategoryId, string> = {
  books: "/library/categories/book-section",
  articles: "/library/categories/articles-section",
  podcasts: "/library/categories/podcasts-section",
  references: "/library/categories/references-materials",
};

export const LIBRARY_NAV_SECTIONS: LibraryNavSection[] = [
  {
    id: "courses",
    heading: { en: "COURSES", ar: "الدورات" },
    pill: { en: "Courses", ar: "الدورات" },
    items: COURSE_FILTERS.map((label) => ({ key: label.en, label, href: "/course" })),
  },
  {
    id: "categories",
    heading: { en: "CATEGORIES", ar: "الفئات" },
    pill: { en: "Categories", ar: "الفئات" },
    items: [
      { key: "books", label: { en: "Books", ar: "الكتب" }, href: LIBRARY_CATEGORY_HREF.books },
      { key: "articles", label: { en: "Articles", ar: "المقالات" }, href: LIBRARY_CATEGORY_HREF.articles },
      { key: "podcasts", label: { en: "Podcasts", ar: "البودكاست" }, href: LIBRARY_CATEGORY_HREF.podcasts },
      {
        key: "references",
        label: { en: "References & Materials", ar: "المراجع والمواد" },
        href: LIBRARY_CATEGORY_HREF.references,
      },
    ],
  },
  {
    id: "areas",
    heading: { en: "AREAS", ar: "المجالات" },
    pill: { en: "Areas", ar: "المجالات" },
    items: [
      { key: "illustration", label: { en: "Illustration", ar: "الرسم التوضيحي" }, href: search("illustration") },
      { key: "graphic-design", label: { en: "Graphic Design", ar: "التصميم الجرافيكي" }, href: search("graphic design") },
      { key: "typography", label: { en: "Typography", ar: "الطباعة" }, href: search("typography") },
      { key: "photography", label: { en: "Photography", ar: "التصوير الفوتوغرافي" }, href: search("photography") },
      { key: "animation", label: { en: "Animation", ar: "الرسوم المتحركة" }, href: search("animation") },
      { key: "interior", label: { en: "Interior Design", ar: "التصميم الداخلي" }, href: search("interior") },
    ],
  },
  {
    id: "software",
    heading: { en: "SOFTWARE", ar: "البرمجيات" },
    pill: { en: "Software", ar: "البرمجيات" },
    items: [
      { key: "photoshop", label: { en: "Adobe Photoshop", ar: "أدوبي فوتوشوب" }, href: search("photoshop") },
      { key: "illustrator", label: { en: "Adobe Illustrator", ar: "أدوبي إليستريتور" }, href: search("illustrator") },
      { key: "indesign", label: { en: "Adobe InDesign", ar: "أدوبي إن ديزاين" }, href: search("indesign") },
      { key: "after-effects", label: { en: "Adobe After Effects", ar: "أدوبي أفتر إفكتس" }, href: search("after effects") },
      { key: "canva", label: { en: "Canva", ar: "كانفا" }, href: search("canva") },
      { key: "procreate", label: { en: "Procreate", ar: "بروكرِيت" }, href: search("procreate") },
    ],
  },
];

export type LibrarySortId = "popular" | "newest" | "az";

export const LIBRARY_SORT_OPTIONS: { id: LibrarySortId; label: Copy }[] = [
  { id: "popular", label: { en: "Popular", ar: "شائع" } },
  { id: "newest", label: { en: "Newest", ar: "الأحدث" } },
  { id: "az", label: { en: "A–Z", ar: "أبجديًا" } },
];
