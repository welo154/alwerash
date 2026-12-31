"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

type Props = ComponentProps<typeof NextLink>;

/**
 * `next/link` that prefetches when the visitor shows intent (hover, focus or
 * touch) instead of as soon as it scrolls into view.
 *
 * Every page here renders per request, so each viewport prefetch is a full server
 * request. With the header, menu, footer and cards on screen, one page view made
 * 20 to 45 of them. See docs/performance/01-load-test.md.
 */
export default function SiteLink({ prefetch, onMouseEnter, onFocus, onTouchStart, ...props }: Props) {
  const [intent, setIntent] = useState(false);

  return (
    <NextLink
      {...props}
      prefetch={prefetch ?? (intent ? null : false)}
      onMouseEnter={(event) => {
        setIntent(true);
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        setIntent(true);
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        setIntent(true);
        onTouchStart?.(event);
      }}
    />
  );
}
