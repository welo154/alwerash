"use client";

import Link from "@/components/navigation/SiteLink";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import {
  LIBRARY_NAV_SECTIONS,
  LIBRARY_SORT_OPTIONS,
  type LibraryCategoryId,
  type LibraryNavSection,
  type LibraryNavSectionId,
  type LibrarySortId,
} from "./library-nav-data";

export type Box = { x: number; y: number; w: number; h: number };

const ACTIVE_PINK = "#FF8CFF";

/** Figma chevron icon: the drawing overflows its box by half the stroke, like the export. */
export function Chevron({ box, open = false }: { box: Box; open?: boolean }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
    >
      <img
        src="/events/icon-nav-chevron.svg"
        alt=""
        className="absolute max-w-none"
        style={{ left: "-4.41%", top: "-9.38%", width: "108.82%", height: "118.76%" }}
      />
    </span>
  );
}

function useDismiss(open: boolean, close: () => void, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close, ref]);
}

function DropdownPanel({
  id,
  arabic,
  fontSize,
  children,
}: {
  id: string;
  arabic: boolean;
  fontSize: number;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      dir={arabic ? "rtl" : "ltr"}
      className={`absolute top-[calc(100%+6px)] z-40 min-w-full rounded-[12px] border border-black/25 bg-white py-[6px] shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${
        arabic ? "right-0 text-right" : "left-0 text-left"
      }`}
      style={{ fontSize, lineHeight: 1.3 }}
    >
      {children}
    </div>
  );
}

const menuItemClass = "block w-full whitespace-nowrap px-[16px] py-[6px] text-black hover:bg-black/[0.04] focus-visible:bg-black/[0.04] focus-visible:outline-none";

/** Outlined pill (filters and sort) that opens a small menu. */
function PillDropdown({
  arabic,
  label,
  box,
  chevron,
  fontSize,
  radius,
  menuFontSize,
  children,
}: {
  arabic: boolean;
  label: string;
  box: Box;
  chevron: Box;
  fontSize: number;
  radius: number;
  menuFontSize: number;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const panelId = useId();
  const close = () => setOpen(false);
  useDismiss(open, close, ref);

  return (
    <div ref={ref} className="absolute" style={{ left: box.x, top: box.y, width: box.w, height: box.h }}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        dir={arabic ? "rtl" : "ltr"}
        className="relative flex size-full items-center border border-black/25 bg-white px-[16px] leading-[19.6px] whitespace-nowrap text-black"
        style={{ borderRadius: radius, fontSize }}
      >
        {label}
        <Chevron box={chevron} open={open} />
      </button>
      {open ? (
        <DropdownPanel id={panelId} arabic={arabic} fontSize={menuFontSize}>
          {children(close)}
        </DropdownPanel>
      ) : null}
    </div>
  );
}

export type PillSpec = { box: Box; chevron: Box };

/** Tablet / mobile replacement for the sidebar: Courses, Categories and Software dropdowns. */
export function LibraryFilterPills({
  arabic,
  active,
  pills,
  fontSize,
  radius = 23,
}: {
  arabic: boolean;
  active: LibraryCategoryId;
  pills: Record<"courses" | "categories" | "software", PillSpec>;
  fontSize: number;
  radius?: number;
}) {
  const locale = arabic ? "ar" : "en";
  return (
    <>
      {LIBRARY_NAV_SECTIONS.filter((section) => section.id !== "areas").map((section) => {
        const spec = pills[section.id as keyof typeof pills];
        return (
          <PillDropdown
            key={section.id}
            arabic={arabic}
            label={section.pill[locale]}
            box={spec.box}
            chevron={spec.chevron}
            fontSize={fontSize}
            radius={radius}
            menuFontSize={fontSize}
          >
            {(close) =>
              section.items.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={close}
                  className={menuItemClass}
                  style={{ color: section.id === "categories" && item.key === active ? ACTIVE_PINK : undefined }}
                >
                  {item.label[locale]}
                </Link>
              ))
            }
          </PillDropdown>
        );
      })}
    </>
  );
}

export function LibrarySortPill({
  arabic,
  value,
  onChange,
  box,
  chevron,
  fontSize,
  radius = 23,
}: {
  arabic: boolean;
  value: LibrarySortId;
  onChange: (value: LibrarySortId) => void;
  box: Box;
  chevron: Box;
  fontSize: number;
  radius?: number;
}) {
  const locale = arabic ? "ar" : "en";
  const current = LIBRARY_SORT_OPTIONS.find((option) => option.id === value) ?? LIBRARY_SORT_OPTIONS[0];
  return (
    <PillDropdown
      arabic={arabic}
      label={current.label[locale]}
      box={box}
      chevron={chevron}
      fontSize={fontSize}
      radius={radius}
      menuFontSize={Math.max(fontSize, 14)}
    >
      {(close) =>
        LIBRARY_SORT_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === value}
            onClick={() => {
              onChange(option.id);
              close();
            }}
            className={`${menuItemClass} ${arabic ? "text-right" : "text-left"} ${option.id === value ? "font-semibold" : ""}`}
          >
            {option.label[locale]}
          </button>
        ))
      }
    </PillDropdown>
  );
}

type SidebarGeometry = {
  top: number;
  fontSize: number;
  lineHeight: number;
  /** Space above each heading. */
  gaps: [number, number, number, number];
  /** Divider position below each of the first three headings (and their open panel). */
  lineOffsets: [number, number, number];
};

const SIDEBAR: Record<"en" | "ar", SidebarGeometry> = {
  en: { top: 42.94, fontSize: 24, lineHeight: 48, gaps: [0, 3, 0, 0], lineOffsets: [-1, -1, 3] },
  ar: { top: 56.91, fontSize: 32, lineHeight: 64, gaps: [0, 0, 0, 0], lineOffsets: [0, 2, 4] },
};

function SidebarSection({
  section,
  arabic,
  active,
  open,
  onToggle,
  gap,
  lineOffset,
  geometry,
}: {
  section: LibraryNavSection;
  arabic: boolean;
  active: LibraryCategoryId;
  open: boolean;
  onToggle: () => void;
  gap: number;
  lineOffset: number | null;
  geometry: SidebarGeometry;
}) {
  const locale = arabic ? "ar" : "en";
  const panelId = useId();
  return (
    <div style={{ marginTop: gap }}>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className={`block w-full font-medium whitespace-nowrap text-black hover:opacity-80 ${arabic ? "text-right" : "text-left"}`}
          style={{ fontSize: geometry.fontSize, lineHeight: `${geometry.lineHeight}px` }}
        >
          {section.heading[locale]}
        </button>
      </h2>
      <div
        id={panelId}
        className="grid transition-[grid-template-rows] duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        {...(!open ? { inert: true } : {})}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className={`my-[8px] flex flex-col border-black/40 ${arabic ? "border-r pr-[11px]" : "border-l pl-[11px]"}`}>
            {section.items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="block hover:opacity-80"
                  style={{
                    fontSize: arabic ? 20 : 18,
                    lineHeight: arabic ? 1.61 : "28.98px",
                    color: section.id === "categories" && item.key === active ? ACTIVE_PINK : "#000",
                  }}
                >
                  {item.label[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {lineOffset === null ? null : (
        <div className="relative h-0">
          <span aria-hidden className="absolute inset-x-0 h-px bg-black/25" style={{ top: lineOffset }} />
        </div>
      )}
    </div>
  );
}

/** Desktop accordion sidebar (collapsed by default, like the design). */
export function LibrarySidebar({ arabic, active }: { arabic: boolean; active: LibraryCategoryId }) {
  const geometry = SIDEBAR[arabic ? "ar" : "en"];
  const [openId, setOpenId] = useState<LibraryNavSectionId | null>(null);
  return (
    <nav
      aria-label={arabic ? "أقسام المكتبة" : "Library sections"}
      dir={arabic ? "rtl" : "ltr"}
      className="absolute w-[266px]"
      style={{ top: geometry.top, ...(arabic ? { right: 91 } : { left: 70 }) } as CSSProperties}
    >
      {LIBRARY_NAV_SECTIONS.map((section, index) => (
        <SidebarSection
          key={section.id}
          section={section}
          arabic={arabic}
          active={active}
          open={openId === section.id}
          onToggle={() => setOpenId((current) => (current === section.id ? null : section.id))}
          gap={geometry.gaps[index]}
          lineOffset={index < 3 ? geometry.lineOffsets[index] : null}
          geometry={geometry}
        />
      ))}
    </nav>
  );
}
