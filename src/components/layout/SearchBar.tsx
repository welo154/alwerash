"use client";

import { useState, useRef, useEffect, useCallback, useId } from "react";
import Link from "@/components/navigation/SiteLink";
import { useRouter } from "next/navigation";
import { pangeaFontFamily } from "@/lib/fonts/pangea";
import { useT } from "@/components/i18n/Tr";
import { LocalizedText } from "@/components/i18n/LocalizedText";

type SearchResult = {
  tracks: { id: string; title: string; titleAr?: string | null; slug: string }[];
  courses: {
    id: string;
    title: string;
    titleAr?: string | null;
    track: { slug: string; title: string; titleAr?: string | null } | null;
  }[];
};

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
      />
    </svg>
  );
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path d="M5 12h12" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 6l6 6-6 6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export type SearchBarVariant = "default" | "toolbar" | "mobileHeader";

type SearchBarProps = {
  /** Green logged-in header: white field + circular arrow, no magnifier */
  variant?: SearchBarVariant;
  autoFocus?: boolean;
  expanded?: boolean;
  outlined?: boolean;
  /** iPad guest header search field */
  layout?: "mobile" | "tablet";
  /** iPad inner-site bar is shorter than the home/hero bar */
  tabletSearch?: "home" | "site";
  /** Overrides the mobile header field width when the shell is narrower than 382px. */
  barWidth?: number;
};

function firstSearchHref(results: SearchResult | null): string | null {
  const track = results?.tracks[0];
  if (track) return `/tracks/${track.slug}`;
  const course = results?.courses[0];
  if (course) return `/course/${course.id}`;
  return null;
}

/** Home header search: same field and arrow as the hero, wired to `/api/search`. */
export function HeroHeaderSearch() {
  const t = useT();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const listboxId = `hero-search-results-${useId().replace(/:/g, "")}`;

  const fetchResults = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setResults(null);
      setOpen(false);
      setLoading(false);
      return;
    }
    const id = ++requestIdRef.current;
    setLoading(true);
    setOpen(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=8`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (id !== requestIdRef.current) return;
      if (res.ok) setResults((await res.json()) as SearchResult);
      else setResults({ tracks: [], courses: [] });
    } catch {
      if (id !== requestIdRef.current) return;
      setResults({ tracks: [], courses: [] });
    } finally {
      if (id === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchResults(query), 250);
    return () => clearTimeout(timer);
  }, [query, fetchResults]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const hasResults = Boolean(results && (results.tracks.length > 0 || results.courses.length > 0));
  const showDropdown = open && query.trim() !== "";

  function openFirstResult() {
    const href = firstSearchHref(results);
    if (href) {
      setOpen(false);
      router.push(href);
      return;
    }
    inputRef.current?.focus();
  }

  return (
    <form
      ref={containerRef}
      className="relative z-[3100] flex items-center gap-[15px]"
      onSubmit={(e) => {
        e.preventDefault();
        openFirstResult();
      }}
    >
      <div
        className="flex shrink-0 items-center justify-center bg-white"
        style={{
          width: 350,
          height: 40,
          padding: "0 12px",
          gap: 10,
          borderRadius: 20,
          border: "0.3px solid rgb(0 0 0 / 40%)",
          background: "#FFF",
          boxSizing: "border-box",
        }}
      >
        <input
          ref={inputRef}
          type="search"
          value={query}
          placeholder={t("Search for courses")}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setOpen(true)}
          className="min-w-0 flex-1 bg-transparent text-[18px] text-[#73726C] placeholder:text-[#73726C] focus:outline-none"
          style={{ fontFamily: pangeaFontFamily }}
          aria-label={t("Search for courses")}
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-haspopup="listbox"
          autoComplete="off"
          suppressHydrationWarning
        />
      </div>
      <button
        type="submit"
        aria-label={t("Search")}
        className="flex h-10 w-10 shrink-0 items-center justify-center"
        suppressHydrationWarning
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="40"
          height="40"
          viewBox="0 0 41 41"
          fill="none"
          aria-hidden
        >
          <path
            d="M20.25 12.25L28.25 20.25L20.25 28.25M28.25 20.25H12.25M40.25 20.25C40.25 31.2957 31.2957 40.25 20.25 40.25C9.2043 40.25 0.25 31.2957 0.25 20.25C0.25 9.2043 9.2043 0.25 20.25 0.25C31.2957 0.25 40.25 9.2043 40.25 20.25Z"
            stroke="var(--Black, #000)"
            strokeWidth="0.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {showDropdown ? (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 top-full z-[3200] mt-2 w-[350px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
        >
          {loading && !results ? (
            <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-slate-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500" />
              Searching...
            </div>
          ) : !hasResults ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              No tracks or courses found for &quot;{query.trim()}&quot;
            </div>
          ) : (
            <div className="max-h-[min(70vh,380px)] overflow-y-auto py-1">
              {results!.tracks.length > 0 ? (
                <ul className="py-1">
                  {results!.tracks.map((track) => (
                    <li key={track.id}>
                      <Link
                        href={`/tracks/${track.slug}`}
                        className="block px-4 py-2.5 text-sm text-slate-800 hover:bg-[#8AF396]"
                        onClick={() => setOpen(false)}
                      >
                        <LocalizedText en={track.title} ar={track.titleAr} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {results!.courses.length > 0 ? (
                <ul className="py-1">
                  {results!.courses.map((course) => (
                    <li key={course.id}>
                      <Link
                        href={`/course/${course.id}`}
                        className="block px-4 py-2.5 text-sm text-slate-800 hover:bg-[#8AF396]"
                        onClick={() => setOpen(false)}
                      >
                        <LocalizedText en={course.title} ar={course.titleAr} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </form>
  );
}

export function SearchBar({
  variant = "default",
  autoFocus = false,
  expanded = false,
  outlined = false,
  layout = "mobile",
  tabletSearch = "home",
  barWidth: barWidthProp,
}: SearchBarProps) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);

  const fetchResults = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setResults(null);
      setOpen(false);
      setLoading(false);
      return;
    }
    const id = ++requestIdRef.current;
    setLoading(true);
    setOpen(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=8`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (id !== requestIdRef.current) return;
      if (res.ok) {
        const data: SearchResult = await res.json();
        setResults(data);
      } else {
        setResults({ tracks: [], courses: [] });
      }
    } catch {
      if (id !== requestIdRef.current) return;
      setResults({ tracks: [], courses: [] });
    } finally {
      if (id === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchResults(query), 250);
    return () => clearTimeout(t);
  }, [query, fetchResults]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const hasResults = results && (results.tracks.length > 0 || results.courses.length > 0);
  const showDropdown = open && query.trim() !== "";

  const uid = useId().replace(/:/g, "");
  const inputId =
    variant === "toolbar"
      ? `header-search-toolbar-${uid}`
      : variant === "mobileHeader"
        ? `header-search-mobile-${uid}`
        : `header-search-${uid}`;
  const listboxId =
    variant === "mobileHeader"
      ? `search-results-listbox-mobile-${uid}`
      : `search-results-listbox-${uid}`;

  if (variant === "mobileHeader") {
    const isTablet = layout === "tablet";
    const barWidth = barWidthProp ?? (isTablet ? 491 : outlined ? 192 : 206);
    const barHeight = isTablet ? 66 : 38;
    return (
      <div
        ref={containerRef}
        className="relative"
        style={{
          width: barWidth,
          height: barHeight,
          pointerEvents: expanded ? "auto" : "none",
        }}
      >
        <label htmlFor={inputId} className="sr-only" suppressHydrationWarning>
          {t("Search for courses")}
        </label>
        <div
          className="flex shrink-0 items-center justify-center"
          style={{
            display: "flex",
            width: barWidth,
            height: barHeight,
            padding: "0 12px",
            justifyContent: "center",
            alignItems: "center",
            gap: 10,
            borderRadius: isTablet ? "14px 8px 8px 28px" : "8px 8px 8px 18px",
            border: isTablet
              ? "1px solid var(--Black, #000)"
              : outlined
                ? "0.3px solid var(--Black, #000)"
                : "0 solid transparent",
            background: isTablet ? "var(--White, #FFF)" : "#FFF",
            boxSizing: "border-box",
            outline: "none",
          }}
        >
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            placeholder={t("Search for courses")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim() && setOpen(true)}
            autoFocus={autoFocus}
            tabIndex={expanded ? 0 : -1}
            className={`min-w-0 flex-1 bg-transparent text-black outline-none ${
              isTablet ? "placeholder:text-black" : "placeholder:text-black/60"
            }`}
            style={{
              flex: "1 0 0",
              color: "var(--Black, #000)",
              fontFamily: pangeaFontFamily,
              fontSize: isTablet ? 20 : 14,
              fontStyle: "normal",
              fontWeight: 400,
              lineHeight: "19.6px",
            }}
            aria-label={t("Search for courses")}
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            aria-haspopup="listbox"
            autoComplete="off"
          />
        </div>
        {showDropdown && expanded ? (
          <div
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 top-full z-[100] mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
          >
            {!results ? (
              <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-slate-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500" />
                Searching...
              </div>
            ) : !hasResults ? (
              <div className="px-3 py-6 text-center text-sm text-slate-500">
                No tracks or courses found for &quot;{query.trim()}&quot;
              </div>
            ) : (
              <div className="max-h-[min(50vh,280px)] overflow-y-auto py-1">
                {results.tracks.map((track) => (
                  <Link
                    key={track.id}
                    href={`/tracks/${track.slug}`}
                    className="block px-3 py-2 text-sm text-slate-800 hover:bg-blue-50"
                    onClick={() => setOpen(false)}
                  >
                    <LocalizedText en={track.title} ar={track.titleAr} />
                  </Link>
                ))}
                {results.courses.map((course) => (
                  <Link
                    key={course.id}
                    href={`/course/${course.id}`}
                    className="block px-3 py-2 text-sm text-slate-800 hover:bg-blue-50"
                    onClick={() => setOpen(false)}
                  >
                    <LocalizedText en={course.title} ar={course.titleAr} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    );
  }

  if (variant === "toolbar") {
    return (
      <div ref={containerRef} className="relative shrink-0">
        <label htmlFor={inputId} className="sr-only" suppressHydrationWarning>
          {t("Search for courses")}
        </label>
        <div
          className="relative flex items-center justify-center bg-white"
          style={{
            width: 350,
            height: 40,
            padding: "0 12px",
            gap: 10,
            borderRadius: 20,
            border: "0.3px solid rgb(0 0 0 / 40%)",
            background: "#FFF",
            boxSizing: "border-box",
          }}
        >
          <input
            id={inputId}
            type="search"
            placeholder={t("Search for courses")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim() && setOpen(true)}
            className="header-search-field min-w-0 bg-transparent text-black outline-none placeholder:text-[var(--Black,#000)] placeholder:opacity-60"
            style={{
              flex: "1 0 0",
              color: "var(--Black, #000)",
              fontFamily: pangeaFontFamily,
              fontSize: 18,
              fontStyle: "normal",
              fontWeight: 400,
              fontVariationSettings: '"wght" 400',
              lineHeight: "19.6px",
            }}
            aria-label={t("Search for courses")}
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            aria-haspopup="listbox"
            autoComplete="off"
          />
          {loading && (
            <span
              className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-slate-200 border-t-white"
              aria-hidden
            />
          )}
        </div>
        {showDropdown && (
          <div
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
          >
            {!results ? (
              <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-slate-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500" />
                Searching...
              </div>
            ) : !hasResults ? (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                No tracks or courses found for &quot;{query.trim()}&quot;
              </div>
            ) : (
              <div className="max-h-[min(70vh,380px)] overflow-y-auto py-1">
                {results.tracks.length > 0 && (
                  <div className="border-b border-slate-100">
                    <div className="sticky top-0 z-10 bg-slate-50/95 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Projects
                    </div>
                    <ul className="py-1">
                      {results.tracks.map((track) => (
                        <li key={track.id}>
                          <Link
                            href={`/tracks/${track.slug}`}
                            className="block px-4 py-2.5 text-sm text-slate-800 transition-colors hover:bg-blue-50 hover:text-blue-700 focus:bg-blue-50 focus:text-blue-700 focus:outline-none"
                            onClick={() => setOpen(false)}
                          >
                            <LocalizedText en={track.title} ar={track.titleAr} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {results.courses.length > 0 && (
                  <div>
                    <div className="sticky top-0 z-10 bg-slate-50/95 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Courses
                    </div>
                    <ul className="py-1">
                      {results.courses.map((course) => (
                        <li key={course.id}>
                          <Link
                            href={`/course/${course.id}`}
                            className="block px-4 py-2.5 text-sm text-slate-800 transition-colors hover:bg-blue-50 hover:text-blue-700 focus:bg-blue-50 focus:text-blue-700 focus:outline-none"
                            onClick={() => setOpen(false)}
                          >
                            <span className="font-medium">
                              <LocalizedText en={course.title} ar={course.titleAr} />
                            </span>
                            {course.track && (
                              <span className="ml-2 text-slate-400">
                                · <LocalizedText en={course.track.title} ar={course.track.titleAr} />
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative flex w-full flex-1">
      <label htmlFor={inputId} className="sr-only" suppressHydrationWarning>
          {t("Search for courses")}
        </label>
      <div className="relative w-full">
        <span className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500">
          <SearchIcon className="h-full w-full" />
        </span>
        <input
          id={inputId}
          type="search"
          placeholder={t("Search for courses")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setOpen(true)}
          className="w-full rounded-full border-0 bg-white py-2 pl-11 pr-10 text-sm font-medium text-black outline-none transition-all placeholder:text-gray-500 focus:ring-2 focus:ring-yellow-400"
          aria-label={t("Search for courses")}
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-haspopup="listbox"
          autoComplete="off"
        />
        {loading && (
          <span
            className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-slate-200 border-t-[var(--color-primary)]"
            aria-hidden
          />
        )}
      </div>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
        >
          {!results ? (
            <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-slate-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500" />
              Searching...
            </div>
          ) : !hasResults ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              No tracks or courses found for &quot;{query.trim()}&quot;
            </div>
          ) : (
            <div className="max-h-[min(70vh,380px)] overflow-y-auto py-1">
              {results.tracks.length > 0 && (
                <div className="border-b border-slate-100">
                  <div className="sticky top-0 z-10 bg-slate-50/95 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Projects
                  </div>
                  <ul className="py-1">
                    {results.tracks.map((track) => (
                      <li key={track.id}>
                        <Link
                          href={`/tracks/${track.slug}`}
                          className="block px-4 py-2.5 text-sm text-slate-800 transition-colors hover:bg-blue-50 hover:text-blue-700 focus:bg-blue-50 focus:text-blue-700 focus:outline-none"
                          onClick={() => setOpen(false)}
                        >
                          <LocalizedText en={track.title} ar={track.titleAr} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {results.courses.length > 0 && (
                <div>
                  <div className="sticky top-0 z-10 bg-slate-50/95 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Courses
                  </div>
                  <ul className="py-1">
                    {results.courses.map((course) => (
                      <li key={course.id}>
                        <Link
                          href={`/course/${course.id}`}
                          className="block px-4 py-2.5 text-sm text-slate-800 transition-colors hover:bg-blue-50 hover:text-blue-700 focus:bg-blue-50 focus:text-blue-700 focus:outline-none"
                          onClick={() => setOpen(false)}
                        >
                          <span className="font-medium">
                            <LocalizedText en={course.title} ar={course.titleAr} />
                          </span>
                          {course.track && (
                            <span className="ml-2 text-slate-400">
                              · <LocalizedText en={course.track.title} ar={course.track.titleAr} />
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

