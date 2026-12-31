import type { CSSProperties } from "react";
import { WORDMARK_GLYPHS, WORDMARK_VIEWBOX } from "./wordmark-glyphs";

/**
 * Opening animation of the guest home page: the wordmark snaps together on the
 * brand green, then the green shrinks into the hero panel while the wordmark
 * lands on the header logo.
 *
 * Only markup lives here. It stays `display: none` (src/app/intro.css) unless
 * the inline script in ./intro-script.ts decides to play it, so it never waits
 * for React, and never shows without JavaScript.
 */
export function SiteIntro() {
  return (
    <div className="site-intro" dir="ltr" aria-hidden suppressHydrationWarning>
      {/* Filled by the script with a copy of the hero panel shape. */}
      <div
        className="site-intro__panel"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: "" }}
      />
      <div className="site-intro__mark">
        <div className="site-intro__word">
          {/* One layer per letter, so the browser can move them off the main thread. */}
          {WORDMARK_GLYPHS.map((glyph, index) => (
            <svg
              key={glyph.id}
              className={`site-intro__glyph${glyph.id === "dot" ? " site-intro__glyph--dot" : ""}`}
              style={{ "--i": index, "--from": index % 2 ? -1 : 1 } as CSSProperties}
              viewBox={WORDMARK_VIEWBOX}
            >
              <path fillRule="evenodd" d={glyph.d} />
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}
