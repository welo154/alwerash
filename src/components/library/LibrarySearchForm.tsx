"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { pangeaFontFamily } from "@/lib/fonts/pangea";

function SearchActionIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="41"
      height="41"
      viewBox="0 0 41 41"
      fill="none"
      className="size-[41px] shrink-0"
      aria-hidden
    >
      <path
        d="M20.5 12.5L28.5 20.5L20.5 28.5M28.5 20.5H12.5M40.5 20.5C40.5 31.5457 31.5457 40.5 20.5 40.5C9.4543 40.5 0.5 31.5457 0.5 20.5C0.5 9.4543 9.4543 0.5 20.5 0.5C31.5457 0.5 40.5 9.4543 40.5 20.5Z"
        stroke="black"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LibrarySearchFormInner({ className }: { className?: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const arabic = useArabicLayout();
  const defaultQuery =
    pathname === "/library/search" ? (searchParams.get("q") ?? "") : "";
  const label = arabic ? "ابحث عن المواد" : "Search for material";

  return (
    <form
      action="/library/search"
      method="get"
      className={`flex shrink-0 items-start gap-[14.5px] ${className ?? ""}`}
    >
      <label className="sr-only" htmlFor="library-search">
        {label}
      </label>
      <div className="mt-[0.5px] flex h-[40.3px] w-[350px] items-center rounded-[25px] border border-black bg-white px-[12px]">
        <input
          id="library-search"
          name="q"
          type="search"
          defaultValue={defaultQuery}
          placeholder={label}
          className="min-w-0 flex-1 border-0 bg-transparent text-[18px] leading-[19.6px] font-normal text-black outline-none placeholder:text-[#73726C]"
          style={{ fontFamily: pangeaFontFamily }}
        />
      </div>
      <button
        type="submit"
        className="flex size-[41px] shrink-0 items-center justify-center rounded-full hover:bg-black/5"
        aria-label={arabic ? "بحث" : "Search"}
      >
        <SearchActionIcon />
      </button>
    </form>
  );
}

export function LibrarySearchForm({ className }: { className?: string }) {
  return (
    <Suspense fallback={null}>
      <LibrarySearchFormInner className={className} />
    </Suspense>
  );
}
