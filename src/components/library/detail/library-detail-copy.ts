import { libraryCardTitle } from "@/components/library/library-card-copy";
import type { LibraryBook } from "@/components/library/library-books";

/** Publishing facts and topics from the design; the catalog does not track them per book yet. */
const DETAIL_COPY = {
  en: {
    crumbs: ["Library", "Books"],
    authors: "Author/s: ",
    description: "Description",
    reads: { count: "+24", label: " Read" },
    learners: { before: "Join", count: "+24", after: " Learners" },
    pages: "Pages",
    labels: { year: "Year", location: "Location", type: "Type", media: "Media", publisher: "Publisher", topics: "Topics" },
    values: { location: "New York, USA", type: "Book", media: "Print Book, eBook", publisher: "Allworth Press" },
    topics: [
      "EDITORIAL DESIGN",
      "PUBLICATION AND MAGAZINE LAYOUT",
      "VISUAL HIERARCHY",
      "TYPOGRAPHY",
      "COLOR",
      "GRID SYSTEMS",
    ],
    page: "Page 1 of 1",
    save: "Save",
    download: "Download",
    share: "Share",
    copied: "Link copied",
  },
  ar: {
    crumbs: ["المكتبة", "الكتب"],
    authors: "المؤلفون: ",
    description: "الوصف",
    reads: { count: "+24", label: " قراءة" },
    learners: { before: "انضم إلى", count: " 24", after: " متعلمًا" },
    pages: "صفحة",
    labels: { year: "السنة", location: "الموقع", type: "النوع", media: "الوسائط", publisher: "الناشر", topics: "المواضيع" },
    values: {
      location: "نيويورك، الولايات المتحدة الأمريكية",
      type: "كتاب",
      media: "كتاب مطبوع، كتاب إلكتروني",
      publisher: "دار أولورث للنشر",
    },
    topics: ["تصميم التحرير", "نشر وتخطيط المجلات", "الهرمية البصرية", "الطباعة", "اللون", "أنظمة الشبكة"],
    page: "الصفحة 1 من 1",
    save: "حفظ",
    download: "تحميل",
    share: "مشاركة",
    copied: "تم نسخ الرابط",
  },
};

export type DetailCopy = (typeof DETAIL_COPY)["en"];

export function detailCopy(arabic: boolean): DetailCopy {
  return DETAIL_COPY[arabic ? "ar" : "en"];
}

export type BookFact = { label: string; value: string };

export type BookDetailText = {
  crumb: string;
  title: string;
  authors: string;
  description: string;
  pages: number;
  /** Year | Location, Type | Media, then Publisher across the row. */
  facts: [[BookFact, BookFact], [BookFact, BookFact], [BookFact]];
};

export function bookDetailText(book: LibraryBook, arabic: boolean): BookDetailText {
  const copy = detailCopy(arabic);
  const { labels, values } = copy;
  const authors = arabic ? (book.authorsAr ?? book.authors ?? book.author) : (book.authors ?? book.author);
  return {
    crumb: libraryCardTitle(arabic, book.title),
    title: arabic
      ? (book.detailTitleAr ?? libraryCardTitle(true, book.title))
      : (book.detailTitle ?? book.title),
    authors: `${copy.authors}${authors}`,
    description: arabic
      ? (book.aboutExcerptAr ?? book.aboutExcerpt ?? book.description)
      : (book.aboutExcerpt ?? book.description),
    pages: book.pages ?? 232,
    facts: [
      [
        { label: labels.year, value: String(book.publishedYear ?? 2003) },
        { label: labels.location, value: values.location },
      ],
      [
        { label: labels.type, value: values.type },
        { label: labels.media, value: values.media },
      ],
      [{ label: labels.publisher, value: values.publisher }],
    ],
  };
}
