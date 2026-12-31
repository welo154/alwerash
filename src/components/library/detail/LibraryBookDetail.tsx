"use client";

import Link from "@/components/navigation/SiteLink";
import { useState, type CSSProperties, type ReactNode } from "react";
import { useT } from "@/components/i18n/Tr";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { StudentProjectThumb } from "@/components/students/StudentProjectThumb";
import type { StudentRatingCard } from "@/components/students/student-rating-types";
import { CategoryRoot } from "@/components/library/category/LibraryCategoryShell";
import {
  ArticleStack,
  BookCover,
  ItemMeta,
  PodcastFeatureCard,
  SaveHeart,
} from "@/components/library/home/LibraryHomeParts";
import { categoryHref } from "@/components/library/home/library-home-data";
import { libraryCardTitle } from "@/components/library/library-card-copy";
import { LIBRARY_BOOKS, getLibraryBookById, type LibraryBook } from "@/components/library/library-books";
import { bookDetailText, detailCopy, type BookDetailText, type DetailCopy } from "./library-detail-copy";
import { LineIcon } from "./library-detail-icons";
import {
  DETAIL_DESKTOP,
  DETAIL_MOBILE,
  DETAIL_TABLET,
  type Box,
  type CardLayout,
  type DetailLayout,
  type RelatedItem,
  type RelatedLayout,
  type RelatedList,
  type StatsLayout,
  type StudentsLayout,
  type TableLayout,
} from "./library-detail-layout";

/** Pangea's ascender + descender, i.e. the `normal` line height Figma uses for this font. */
const NORMAL = 1.268;
const ITALIC = "not-italic [font-variation-settings:'ital'_1]";
const HIDE_SCROLLBAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const FULL_BLEED = "absolute left-1/2 w-screen -translate-x-1/2";
const MEDIA_TITLE = "The Secret Lives of Color";
const BOOK_COVER = { w: 194, h: 294.464 };
const ARTICLE_W = 208.926;
/** Article stacks start this far above the book covers in the same row. */
const ARTICLE_LIFT = 2.46;

const RELATED_IDS: Record<RelatedList, string[]> = {
  primary: [
    "secret-lives-of-color",
    "editing-by-design",
    "design-dk",
    "kafka-dream",
    "blue-day-film",
    "green-portrait",
    "mid-century-modern",
  ],
  alt: ["work", "kafka-dream", "blue-day-film", "korean-toc", "selfhood", "futurism", "doodle-school"],
};

const DESIGN_STUDENT_CARD: StudentRatingCard = {
  quote:
    "This class helped me understand that I already have a style within me... and all I need to do is trust myself and my process. The exercises and the way Ali explains them are awesome. Thank you for sharing.",
  initials: "MS",
  name: "MOHAMED SABRY",
  role: "3D Animation",
};

/** The page never lists the book it is about; its slot takes the next unused book. */
function relatedBooks(list: RelatedList, currentId: string): LibraryBook[] {
  const ids = RELATED_IDS[list];
  const spare = LIBRARY_BOOKS.filter((book) => book.id !== currentId && !ids.includes(book.id));
  let next = 0;
  return ids
    .map((id) => (id === currentId ? spare[next++] : getLibraryBookById(id)))
    .filter((book): book is LibraryBook => Boolean(book));
}

type Kind = "desktop" | "tablet" | "mobile";

type PageData = {
  arabic: boolean;
  book: LibraryBook;
  text: BookDetailText;
  copy: DetailCopy;
  cards: StudentRatingCard[];
};

export function LibraryBookDetail({
  book,
  studentCards,
}: {
  book: LibraryBook;
  studentCards: StudentRatingCard[] | null;
}) {
  const arabic = useArabicLayout();
  const locale = arabic ? "ar" : "en";
  const data: PageData = {
    arabic,
    book,
    text: bookDetailText(book, arabic),
    copy: detailCopy(arabic),
    cards: studentCards ?? Array.from({ length: 4 }, () => DESIGN_STUDENT_CARD),
  };
  return (
    <CategoryRoot>
      <DetailFrame
        {...data}
        kind="desktop"
        frame={1440}
        layout={DETAIL_DESKTOP[locale]}
        className="hidden max-w-[1440px] lg:block"
      />
      <DetailFrame
        {...data}
        kind="tablet"
        frame={744}
        layout={DETAIL_TABLET[locale]}
        className="hidden max-w-[744px] min-[744px]:block lg:hidden"
      />
      <DetailFrame
        {...data}
        kind="mobile"
        frame={393}
        layout={DETAIL_MOBILE[locale]}
        className="max-w-[393px] min-[744px]:hidden"
      />
    </CategoryRoot>
  );
}

type FrameProps = PageData & { kind: Kind; frame: number; layout: DetailLayout; className: string };

/**
 * Desktop is one fixed canvas with a scrolling info card. Tablet and mobile stack the card,
 * related row and students panel in flow so longer copy pushes the rest down.
 */
function DetailFrame({ kind, frame, layout: L, className, ...data }: FrameProps) {
  const chrome = <PageChrome L={L} frame={frame} {...data} />;
  const related = <Related R={L.related} frame={frame} {...data} />;
  const students = <Students S={L.students} kind={kind} {...data} />;

  if (L.card.scroll) {
    const box = L.card.box;
    return (
      <div className={`relative mx-auto w-full ${className}`} style={{ height: L.height }}>
        {chrome}
        <InfoCard
          C={L.card}
          {...data}
          className="absolute"
          style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
        />
        <div className="absolute inset-x-0" style={{ top: L.related.heading.y }}>
          {related}
        </div>
        <div className="absolute inset-x-0" style={{ top: L.students.box.y }}>
          {students}
        </div>
      </div>
    );
  }

  const cardBottom = L.card.box.y + L.card.box.h;
  const studentsBottom = L.students.box.y + L.students.box.h;
  return (
    <div className={`relative mx-auto w-full ${className}`}>
      <div className="relative" style={{ height: L.card.box.y }}>
        {chrome}
      </div>
      <InfoCard C={L.card} {...data} style={{ marginLeft: L.card.box.x, width: L.card.box.w }} />
      <div
        className="relative"
        style={{ marginTop: L.related.heading.y - cardBottom, height: L.students.box.y - L.related.heading.y }}
      >
        {related}
      </div>
      <div className="relative" style={{ height: L.students.box.h, marginBottom: L.height - studentsBottom }}>
        {students}
      </div>
    </div>
  );
}

function PageChrome({ L, frame, arabic, book, text, copy }: PageData & { L: DetailLayout; frame: number }) {
  const c = L.crumbs;
  const crumbs: { label: string; href?: string }[] = [
    { label: copy.crumbs[0], href: "/library" },
    { label: copy.crumbs[1], href: categoryHref.books },
    { label: text.crumb },
  ];
  return (
    <>
      <nav aria-label={arabic ? "مسار التنقل" : "Breadcrumb"} dir={arabic ? "rtl" : "ltr"}>
        {crumbs.map(({ label, href }, i) => {
          const style: CSSProperties = {
            top: c.y,
            fontSize: c.size,
            lineHeight: NORMAL,
            ...(arabic ? { right: frame - c.at[i] } : { left: c.at[i] }),
          };
          const cls = "absolute whitespace-nowrap text-black opacity-60";
          return href ? (
            <Link key={label} href={href} className={cls} style={style}>
              {label}
            </Link>
          ) : (
            <span key={label} aria-current="page" className={cls} style={style}>
              {label}
            </span>
          );
        })}
        {c.chevrons.map((box, i) => (
          <LineIcon key={i} name={arabic ? "chevronPrev" : "chevronNext"} box={box} stroke={c.stroke} opacity={0.6} />
        ))}
      </nav>
      <span
        aria-hidden
        className={`${FULL_BLEED} h-px`}
        style={{ top: c.lineY, backgroundColor: `rgb(0 0 0 / ${c.lineAlpha})` }}
      />
      <DetailCover book={book} box={L.cover} />
      <Pager P={L.pager} label={copy.page} />
      <Actions A={L.actions} copy={copy} title={text.crumb} />
    </>
  );
}

function DetailCover({ book, box }: { book: LibraryBook; box: DetailLayout["cover"] }) {
  const raw = book.detailImageSrc;
  return (
    <>
      <span
        className="absolute block overflow-hidden rounded-r-[20px] bg-[#d9d9d9] shadow-[16px_16px_11px_0px_#0000001a]"
        style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
      >
        <img
          src={raw ?? `/library/covers/${book.id}.webp`}
          alt={book.imageAlt}
          width={box.w}
          height={box.h}
          className="absolute inset-0 size-full max-w-none"
        />
        {raw ? <span className="absolute inset-0 rounded-r-[20px] shadow-[inset_-3px_0px_5px_0px_#00000040]" /> : null}
      </span>
      {raw ? (
        <>
          <span
            aria-hidden
            className="absolute w-px bg-[#616161]"
            style={{ left: box.x + box.spine[0], top: box.y, height: box.h }}
          />
          <span
            aria-hidden
            className="absolute w-px bg-white"
            style={{ left: box.x + box.spine[1], top: box.y, height: box.h }}
          />
        </>
      ) : null}
    </>
  );
}

function Pager({ P, label }: { P: DetailLayout["pager"]; label: string }) {
  return (
    <div aria-label={label} role="group">
      <span
        className="absolute flex items-center rounded-[8px] border border-black/30 bg-white leading-[19.6px]"
        style={{ left: P.box.x, top: P.box.y, width: P.box.w, height: P.box.h, paddingLeft: P.padX, fontSize: P.size }}
      >
        1
      </span>
      <LineIcon name="chevronDown" box={P.chevron} stroke={P.chevron.stroke} />
      <span
        className="absolute whitespace-nowrap leading-[1.27]"
        style={{ left: P.slash.x, top: P.slash.y, fontSize: P.slash.size }}
      >
        / 1
      </span>
    </div>
  );
}

function IconButton({
  box,
  label,
  pressed,
  onClick,
  children,
}: {
  box: Box;
  label: string;
  pressed?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="absolute"
      style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
    >
      {children}
    </button>
  );
}

function Actions({ A, copy, title }: { A: DetailLayout["actions"]; copy: DetailCopy; title: string }) {
  const [saved, setSaved] = useState(false);
  const share = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => undefined);
    } else {
      navigator.clipboard?.writeText(url).catch(() => undefined);
    }
  };
  const icon = (box: Box) => ({ x: 0, y: 0, w: box.w, h: box.h });
  return (
    <>
      <IconButton box={A.heart} label={`${copy.save} ${title}`} pressed={saved} onClick={() => setSaved((v) => !v)}>
        <LineIcon name="heart" box={icon(A.heart)} stroke={A.heart.stroke} fill={saved ? "black" : "white"} />
      </IconButton>
      <IconButton box={A.download} label={`${copy.download} ${title}`}>
        <LineIcon name="download" box={icon(A.download)} stroke={A.download.stroke} />
      </IconButton>
      <IconButton box={A.share} label={`${copy.share} ${title}`} onClick={share}>
        <LineIcon name="share" box={icon(A.share)} stroke={A.share.stroke} />
      </IconButton>
    </>
  );
}

/** Margins between the card's text blocks so each one starts where Figma puts it. */
function cardGaps(C: CardLayout) {
  const end = (block: { top: number; size: number; lines?: number }, lh: number) =>
    block.top + (block.lines ?? 1) * block.size * lh;
  return {
    author: C.author.top - end(C.title, NORMAL),
    stats: C.stats.top - end(C.author, NORMAL),
    label: C.label.top - (C.stats.top + C.stats.h),
    desc: C.desc.top - end(C.label, NORMAL),
    table: C.table.top - end(C.desc, 1.27),
  };
}

function InfoCard({
  C,
  arabic,
  text,
  copy,
  className = "",
  style,
}: PageData & { C: CardLayout; className?: string; style?: CSSProperties }) {
  const gap = cardGaps(C);
  const inset = (value: number): CSSProperties => (arabic ? { marginRight: value } : { marginLeft: value });
  const content = (
    <div dir={arabic ? "rtl" : "ltr"} className={arabic ? "text-right" : ""}>
      <h1 className="font-medium" style={{ ...inset(C.title.inset), width: C.title.w, fontSize: C.title.size, lineHeight: NORMAL }}>
        {text.title}
      </h1>
      <p
        className="text-[#00000099]"
        style={{ ...inset(C.author.inset), marginTop: gap.author, fontSize: C.author.size, lineHeight: NORMAL }}
      >
        {text.authors}
      </p>
      <Stats s={C.stats} arabic={arabic} copy={copy} pages={text.pages} style={{ marginTop: gap.stats }} />
      <h2
        className="opacity-60"
        style={{ ...inset(C.label.inset), marginTop: gap.label, fontSize: C.label.size, lineHeight: NORMAL }}
      >
        {copy.description}
      </h2>
      <p
        style={{ ...inset(C.desc.inset), marginTop: gap.desc, width: C.desc.w, fontSize: C.desc.size, lineHeight: 1.27 }}
      >
        {text.description}
      </p>
      <FactsTable t={C.table} arabic={arabic} text={text} copy={copy} style={{ marginTop: gap.table }} />
    </div>
  );
  return (
    <section
      aria-label={text.title}
      className={`rounded-[50px] border-2 border-[#89f496] bg-white ${className}`}
      style={style}
    >
      {C.scroll ? (
        <div
          className={`size-full overflow-y-auto overscroll-contain rounded-[48px] ${HIDE_SCROLLBAR}`}
          style={{ paddingTop: C.title.top, paddingBottom: C.bottom }}
        >
          {content}
        </div>
      ) : (
        <div style={{ paddingTop: C.title.top, paddingBottom: C.bottom }}>{content}</div>
      )}
    </section>
  );
}

const AVATARS = [
  { initials: "AS", fill: "#ffffff" },
  { initials: "MA", fill: "#89f496" },
  { initials: "FM", fill: "#66e0f2" },
];

function Stats({
  s,
  arabic,
  copy,
  pages,
  style,
}: {
  s: StatsLayout;
  arabic: boolean;
  copy: DetailCopy;
  pages: number;
  style?: CSSProperties;
}) {
  const text = (size: number): CSSProperties => ({ fontSize: size, lineHeight: NORMAL });
  const end = (x: number): CSSProperties => (arabic ? { right: s.w - x } : { left: x });
  const twoLine = s.reads.w !== undefined;
  return (
    <div dir="ltr" className="relative" style={{ width: s.w, height: s.h, marginLeft: s.x, marginRight: "auto", ...style }}>
      <span aria-hidden className="absolute inset-0 border border-black/20" />
      {s.dividers.map((d) => (
        <span key={d.x} aria-hidden className="absolute w-px bg-black/35" style={{ left: d.x, top: d.y, height: d.h }} />
      ))}
      {AVATARS.map((avatar, i) => (
        <span
          key={avatar.initials}
          aria-hidden
          className="absolute flex items-center justify-center rounded-full border border-black font-semibold"
          style={{
            left: s.avatars.xs[i] - 0.5,
            top: s.avatars.y - 0.5,
            width: s.avatars.d + 1,
            height: s.avatars.d + 1,
            backgroundColor: avatar.fill,
            ...text(s.avatars.size),
          }}
        >
          {avatar.initials}
        </span>
      ))}
      {twoLine ? (
        <span
          dir={arabic ? "rtl" : "ltr"}
          className="absolute"
          style={{ ...end(s.reads.x), top: s.reads.y, width: s.reads.w, fontSize: s.reads.size, lineHeight: 0.9914 }}
        >
          {copy.learners.before}
          {arabic ? copy.learners.count : <span className={ITALIC}>{copy.learners.count}</span>}
          {copy.learners.after}
        </span>
      ) : (
        <span
          dir={arabic ? "rtl" : "ltr"}
          className={`absolute whitespace-nowrap ${arabic ? ITALIC : ""}`}
          style={{ ...end(s.reads.x), top: s.reads.y, ...text(s.reads.size) }}
        >
          {arabic ? (
            `${copy.reads.count}${copy.reads.label}`
          ) : (
            <>
              <span className={ITALIC}>{copy.reads.count}</span>
              {copy.reads.label}
            </>
          )}
        </span>
      )}
      <LineIcon name="book" box={s.book} stroke={s.book.stroke} />
      <span
        dir={arabic ? "rtl" : "ltr"}
        className={`absolute whitespace-nowrap ${arabic ? ITALIC : ""}`}
        style={{ ...end(s.pages.x), top: s.pages.y, ...text(s.pages.size) }}
      >
        {arabic ? (
          `${pages} ${copy.pages}`
        ) : (
          <>
            <span className={ITALIC}>{pages} </span>
            {copy.pages}
          </>
        )}
      </span>
      <LineIcon name="like" box={s.like} stroke={s.like.stroke} />
      <span className="absolute whitespace-nowrap" style={{ left: s.rating.x, top: s.rating.y, ...text(s.rating.size) }}>
        98%
      </span>
    </div>
  );
}

function FactsTable({
  t,
  arabic,
  text,
  copy,
  style,
}: {
  t: TableLayout;
  arabic: boolean;
  text: BookDetailText;
  copy: DetailCopy;
  style?: CSSProperties;
}) {
  const tops = t.rows.reduce<number[]>((acc, _, i) => [...acc, i === 0 ? 0 : acc[i - 1] + t.rows[i - 1]], []);
  const total = tops[tops.length - 1] + t.rows[t.rows.length - 1];
  const at = (col: number, top: number): CSSProperties => (arabic ? { right: t.w - col, top } : { left: col, top });
  /** Rows spanning the table start where reading starts: left in English, the wide column in Arabic. */
  const startCol = arabic ? t.cols[1] : t.cols[0];
  const fact = (key: string, label: string, value: string, col: number, row: number) => (
    <div key={key} dir={arabic ? "rtl" : "ltr"}>
      <span
        className="absolute whitespace-nowrap opacity-60"
        style={{ ...at(col, tops[row] + t.labelY[row]), fontSize: t.labelSize, lineHeight: NORMAL }}
      >
        {label}
      </span>
      <span
        className="absolute whitespace-nowrap"
        style={{ ...at(col, tops[row] + t.valueY[row]), fontSize: t.valueSize, lineHeight: 1.27 }}
      >
        {value}
      </span>
    </div>
  );
  const [[year, location], [type, media], [publisher]] = text.facts;
  const topicsTop = tops[3];
  return (
    <div dir="ltr" className="relative" style={{ width: t.w, height: total, marginLeft: t.x, marginRight: "auto", ...style }}>
      {[...tops, total].map((y) => (
        <span key={y} aria-hidden className="absolute left-0 h-px w-full bg-black/20" style={{ top: y - 0.5 }} />
      ))}
      <span aria-hidden className="absolute top-0 left-0 w-px bg-black/35" style={{ height: total, left: -0.5 }} />
      <span aria-hidden className="absolute top-0 w-px bg-black/35" style={{ height: total, left: t.w - 0.5 }} />
      <span
        aria-hidden
        className="absolute top-0 w-px bg-black/35"
        style={{ left: t.colDivider - 0.5, height: t.rows[0] + t.rows[1] }}
      />
      {fact("year", year.label, year.value, t.cols[0], 0)}
      {fact("location", location.label, location.value, t.cols[1], 0)}
      {fact("type", type.label, type.value, t.cols[0], 1)}
      {fact("media", media.label, media.value, t.cols[1], 1)}
      {fact("publisher", publisher.label, publisher.value, startCol, 2)}
      <span
        dir={arabic ? "rtl" : "ltr"}
        className="absolute whitespace-nowrap opacity-60"
        style={{ ...at(startCol, topicsTop + t.labelY[3]), fontSize: t.labelSize, lineHeight: NORMAL }}
      >
        {copy.labels.topics}
      </span>
      <ul>
        {copy.topics.map((topic, i) => {
          const pill = t.pills[i];
          return (
            <li
              key={topic}
              dir={arabic ? "rtl" : "ltr"}
              className="absolute flex -translate-x-1/2 items-center justify-center border border-black/30 bg-white px-[16px] leading-[19.6px] font-bold whitespace-nowrap"
              style={{
                left: pill.c,
                top: topicsTop + pill.y,
                height: t.pill.h,
                minWidth: pill.w,
                fontSize: t.pill.size,
                borderRadius: t.pill.radius,
              }}
            >
              {topic}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Related({ R, frame, arabic, book }: PageData & { R: RelatedLayout; frame: number }) {
  const books = relatedBooks(R.list, book.id);
  const y0 = R.heading.y;
  const strong = R.heading.strong === "bold" ? "font-bold" : "font-semibold";
  return (
    <>
      <h2
        dir={arabic ? "rtl" : "ltr"}
        className="absolute top-0 leading-[1.2] whitespace-nowrap"
        style={{ fontSize: R.heading.size, ...(arabic ? { right: R.heading.inset } : { left: R.heading.inset }) }}
      >
        {arabic ? (
          <>
            عناصر <span className={`${strong} ${ITALIC}`}>ذات صلة</span>
          </>
        ) : (
          <>
            <span className={`${strong} ${ITALIC}`}>RELATED</span> ITEMS
          </>
        )}
      </h2>
      {R.items ? (
        <RelatedGrid items={R.items} y0={y0} books={books} R={R} arabic={arabic} />
      ) : (
        <RelatedRow R={R} y0={y0} books={books} arabic={arabic} frame={frame} />
      )}
    </>
  );
}

function RelatedThing({ kind, book, arabic }: { kind: RelatedItem["kind"]; book?: LibraryBook; arabic: boolean }) {
  if (kind === "book" && book) {
    return (
      <Link href={`/library/books/${book.id}`} aria-label={libraryCardTitle(arabic, book.title)} className="block">
        <BookCover id={book.id} width={BOOK_COVER.w} height={BOOK_COVER.h} alt="" />
      </Link>
    );
  }
  const label = libraryCardTitle(arabic, MEDIA_TITLE);
  if (kind === "podcast") {
    return (
      <Link href={categoryHref.podcasts} aria-label={label} className="block">
        <PodcastFeatureCard arabic={arabic} />
      </Link>
    );
  }
  return (
    <Link href={categoryHref.articles} aria-label={label} className="block">
      <ArticleStack />
    </Link>
  );
}

function heartLabel(arabic: boolean, title: string) {
  return arabic ? `حفظ ${libraryCardTitle(true, title)}` : `Save ${title}`;
}

function RelatedGrid({
  items,
  y0,
  books,
  R,
  arabic,
}: {
  items: RelatedItem[];
  y0: number;
  books: LibraryBook[];
  R: RelatedLayout;
  arabic: boolean;
}) {
  let next = 0;
  return (
    <>
      {items.map((item, i) => {
        const book = item.kind === "book" ? books[next++] : undefined;
        if (item.kind === "book" && !book) return null;
        const title = book?.title ?? MEDIA_TITLE;
        return (
          <div key={i}>
            <div className="absolute" style={{ left: item.at.x, top: item.at.y - y0 }}>
              <RelatedThing kind={item.kind} book={book} arabic={arabic} />
            </div>
            <ItemMeta
              title={title}
              arabic={arabic}
              width={R.meta.width}
              fontSize={R.meta.fontSize}
              priceColor={R.meta.priceColor}
              style={{ left: item.meta.x, top: item.meta.y - y0 }}
            />
            <SaveHeart
              width={item.heart.w}
              height={item.heart.h}
              label={heartLabel(arabic, title)}
              style={{ left: item.heart.x, top: item.heart.y - y0 }}
            />
          </div>
        );
      })}
    </>
  );
}

/** Room above the row for the article paperclip, which pokes out of its card. */
const ROW_PAD = 12;
const ROW_HEIGHT = 380;

function RelatedRow({
  R,
  y0,
  books,
  arabic,
  frame,
}: {
  R: RelatedLayout;
  y0: number;
  books: LibraryBook[];
  arabic: boolean;
  frame: number;
}) {
  const row = R.row;
  if (!row) return null;
  let next = 0;
  return (
    <div
      dir={arabic ? "rtl" : "ltr"}
      className={`absolute flex items-start overflow-x-auto overflow-y-hidden ${HIDE_SCROLLBAR}`}
      style={{
        left: "50%",
        width: frame,
        marginLeft: -frame / 2,
        top: row.y - y0 - ROW_PAD,
        height: ROW_HEIGHT + ROW_PAD,
        paddingTop: ROW_PAD,
        paddingInline: row.start,
      }}
    >
      {row.kinds.map((kind, i) => {
        const book = kind === "book" ? books[next++] : undefined;
        if (kind === "book" && !book) return null;
        const title = book?.title ?? MEDIA_TITLE;
        const spot = kind === "book" ? row.book : row.article;
        const width = kind === "book" ? BOOK_COVER.w : ARTICLE_W;
        const gap = i === 0 ? 0 : row.gaps[Math.min(i - 1, row.gaps.length - 1)];
        return (
          <div
            key={`${kind}-${i}`}
            dir="ltr"
            className="relative shrink-0"
            style={{
              width,
              height: ROW_HEIGHT - 20,
              marginInlineStart: gap,
              marginTop: kind === "article" ? -ARTICLE_LIFT : 0,
            }}
          >
            <RelatedThing kind={kind} book={book} arabic={arabic} />
            <ItemMeta
              title={title}
              arabic={arabic}
              width={R.meta.width}
              fontSize={R.meta.fontSize}
              priceColor={R.meta.priceColor}
              style={{ left: arabic ? spot.meta.x - R.meta.width : spot.meta.x, top: spot.meta.y }}
            />
            <SaveHeart
              width={spot.heart.w}
              height={spot.heart.h}
              label={heartLabel(arabic, title)}
              style={{ left: spot.heart.x, top: spot.heart.y }}
            />
          </div>
        );
      })}
    </div>
  );
}

function StudentsHeading({ kind, arabic }: { kind: Kind; arabic: boolean }) {
  if (arabic) {
    if (kind === "desktop") {
      return (
        <>
          <span className="block">لماذا يحب الطلاب</span>
          <span className="block font-bold">الــورش</span>
        </>
      );
    }
    if (kind === "tablet") {
      return (
        <>
          لماذا يحب الطلاب <span className="font-bold">الورش</span>
        </>
      );
    }
    return (
      <>
        لماذا <span className="font-semibold">يحبنا</span> الطلاب
      </>
    );
  }
  if (kind === "mobile") {
    return (
      <>
        <span className="block">WHY STUDENTS</span>
        <span className="block">
          <span className={`font-bold ${ITALIC}`}>LOVE</span> US
        </span>
      </>
    );
  }
  return (
    <>
      <span className="block">WHY STUDENTS LOVE</span>
      <span className="block">
        <span className={`font-light ${ITALIC}`}>AL</span>
        <span className={`font-bold ${ITALIC}`}>WERASH</span>
      </span>
    </>
  );
}

function Students({ S, kind, arabic, cards }: PageData & { S: StudentsLayout; kind: Kind }) {
  const y0 = S.box.y;
  if (cards.length === 0) return null;
  return (
    <section aria-label={arabic ? "لماذا يحبنا الطلاب" : "Why students love Alwerash"}>
      <div
        aria-hidden
        className="absolute bg-[#004b3c]"
        style={{ left: S.box.x, top: 0, width: S.box.w, height: S.box.h, borderRadius: S.radius }}
      />
      <h2
        dir={arabic ? "rtl" : "ltr"}
        className="absolute leading-[1.2] whitespace-nowrap text-white"
        style={{ top: S.title.y - y0, fontSize: S.title.size, ...(arabic ? { right: S.title.inset } : { left: S.title.inset }) }}
      >
        <StudentsHeading kind={kind} arabic={arabic} />
      </h2>
      {cards.slice(0, S.cards.length).map((card, i) => (
        <StudentCard key={`${card.name}-${i}`} card={card} x={S.cards[i].x} y={S.cards[i].y - y0} C={S.card} arabic={arabic} />
      ))}
    </section>
  );
}

/** Figma measures the card's contents from its outer edge; CSS from inside the 1px border. */
const CARD_BORDER = 1;

function StudentCard({
  card,
  x,
  y,
  C,
  arabic,
}: {
  card: StudentRatingCard;
  x: number;
  y: number;
  C: StudentsLayout["card"];
  arabic: boolean;
}) {
  const t = useT();
  const b = CARD_BORDER;
  const side = (inset: number): CSSProperties => (arabic ? { right: inset - b } : { left: inset - b });
  const quote = t(card.quote);
  return (
    <figure
      className="absolute m-0 border border-black/30 bg-white"
      style={{ left: x, top: y, width: C.w, height: C.h, borderRadius: C.radius }}
    >
      <span className="absolute" style={{ left: C.thumb.x - b, top: C.thumb.y - b, width: C.thumb.w, height: C.thumb.h }}>
        <StudentProjectThumb
          src={card.projectImage}
          name={card.name}
          className={`block size-full overflow-hidden border border-black/30 bg-[#e7e7e7] ${
            C.thumb.radius === 20 ? "rounded-[20px]" : "rounded-[36px]"
          }`}
        />
      </span>
      <span
        aria-hidden
        className="absolute block rotate-180 leading-[1.2]"
        style={{ left: C.mark.x - b, top: C.mark.y - b, width: C.mark.w, height: C.mark.h, fontSize: C.mark.size }}
      >
        “
      </span>
      <blockquote
        dir={arabic ? "rtl" : "ltr"}
        className={`absolute m-0 ${arabic ? "text-right" : ""}`}
        style={{ ...side(C.quote.x), top: C.quote.y - b, width: C.quote.w, fontSize: C.quote.size, lineHeight: NORMAL }}
      >
        {arabic ? `"${quote}"` : `“${quote}”`}
      </blockquote>
      <figcaption>
        <span
          aria-hidden
          className="absolute flex items-center justify-center rounded-full border border-black/30 bg-white font-semibold"
          style={{
            left: C.avatar.x - b,
            top: C.avatar.y - b,
            width: C.avatar.w,
            height: C.avatar.h,
            fontSize: C.avatar.size,
            lineHeight: NORMAL,
          }}
        >
          {card.initials}
        </span>
        <span
          dir={arabic ? "rtl" : "ltr"}
          className={`absolute whitespace-nowrap ${arabic ? "" : "uppercase"}`}
          style={{ ...side(C.name.x), top: C.name.y - b, fontSize: C.name.size, lineHeight: NORMAL }}
        >
          {t(card.name)}
        </span>
        <span
          dir={arabic ? "rtl" : "ltr"}
          className="absolute flex -translate-x-1/2 items-center justify-center border border-black/30 bg-[#64e1ff] px-[16px] leading-[19.6px] whitespace-nowrap text-[#141413]"
          style={{
            left: C.pill.c - b,
            top: C.pill.y - b,
            height: C.pill.h,
            minWidth: C.pill.w,
            fontSize: C.pill.size,
            borderRadius: C.pill.radius,
          }}
        >
          {t(card.role)}
        </span>
      </figcaption>
    </figure>
  );
}
