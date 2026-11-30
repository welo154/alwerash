"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

/**
 * How often a playing video saves its position.
 *
 * The player reports the time about four times a second. The previous code
 * restarted a 5 second timer on each report, so the timer never ran out while a
 * video was playing: progress was saved only after a pause, and closing the tab
 * mid-lesson lost it. Saves now go out on a fixed interval while playing, once
 * more shortly after the last report (pause or end), and when the tab is hidden
 * or closed.
 *
 * The interval is also the main dial for server load: every concurrent viewer
 * costs one request per interval.
 */
const SAVE_INTERVAL_MS = 15_000;
/** Reports stop on pause; this sends the final position soon after. */
const TRAILING_SAVE_MS = 3_000;
const PROGRESS_API = "/api/learning/progress/lesson";

type Props = {
  lessonId: string;
  /** Optional: resume position from server. If not provided, fetched on mount. */
  initialLastPositionSeconds?: number;
  /** Optional: cumulative watch seconds already stored for this lesson (SSR). */
  initialWatchSeconds?: number;
  /** Optional: called on every progress update (e.g. for UI like "Mark complete" in last 5s). */
  onProgress?: (currentTime: number, duration: number) => void;
  children: ReactNode;
};

function getLastPositionSeconds(
  initialLastPositionSeconds: number | undefined,
  fetched: number | null
): number {
  if (typeof initialLastPositionSeconds === "number" && initialLastPositionSeconds > 0) {
    return initialLastPositionSeconds;
  }
  if (typeof fetched === "number" && fetched > 0) {
    return fetched;
  }
  return 0;
}

export function ProgressTracker({
  lessonId,
  initialLastPositionSeconds,
  initialWatchSeconds,
  onProgress: onProgressCallback,
  children,
}: Props) {
  const [fetchedPosition, setFetchedPosition] = useState<number | null>(null);
  const latestRef = useRef<{ position: number; duration: number } | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSentAtRef = useRef(0);
  const dirtyRef = useRef(false);
  const serverWatchRef = useRef(Math.max(0, Math.round(initialWatchSeconds ?? 0)));
  const peakPlaybackRef = useRef(
    Math.max(
      0,
      Math.round(initialLastPositionSeconds ?? 0),
      Math.round(initialWatchSeconds ?? 0)
    )
  );

  const initialTime = getLastPositionSeconds(initialLastPositionSeconds, fetchedPosition);

  useEffect(() => {
    serverWatchRef.current = Math.max(0, Math.round(initialWatchSeconds ?? 0));
    peakPlaybackRef.current = Math.max(
      Math.round(initialLastPositionSeconds ?? 0),
      serverWatchRef.current
    );
  }, [lessonId, initialLastPositionSeconds, initialWatchSeconds]);

  useEffect(() => {
    setFetchedPosition(null);
  }, [lessonId]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${PROGRESS_API}/${encodeURIComponent(lessonId)}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (data: { lastPositionSeconds?: number; watchSeconds?: number } | null) => {
          if (cancelled || !data) return;
          const sec = data.lastPositionSeconds;
          if (typeof sec === "number" && sec > 0) {
            setFetchedPosition(sec);
          }
          const w = data.watchSeconds;
          if (typeof w === "number" && w >= 0) {
            serverWatchRef.current = Math.max(serverWatchRef.current, w);
            peakPlaybackRef.current = Math.max(peakPlaybackRef.current, w, sec ?? 0);
          }
        }
      )
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  const sendProgress = useCallback(
    (positionSeconds: number, durationSeconds: number) => {
      const dur =
        Number.isFinite(durationSeconds) && durationSeconds > 0
          ? Math.round(durationSeconds)
          : undefined;
      const peakCapped =
        dur !== undefined ? Math.min(peakPlaybackRef.current, dur) : peakPlaybackRef.current;
      const watchedSecondsTotal = Math.max(
        serverWatchRef.current,
        Math.round(peakCapped)
      );

      lastSentAtRef.current = Date.now();
      dirtyRef.current = false;

      fetch(`${PROGRESS_API}/${encodeURIComponent(lessonId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        // Lets the request finish when it is sent while the page is closing.
        keepalive: true,
        body: JSON.stringify({
          positionSeconds: Math.round(positionSeconds),
          durationSeconds: dur,
          watchedSecondsTotal,
        }),
      })
        .then(async (res) => {
          if (!res.ok) return;
          const body = (await res.json()) as { watchSeconds?: number };
          if (typeof body.watchSeconds === "number" && body.watchSeconds >= 0) {
            serverWatchRef.current = Math.max(serverWatchRef.current, body.watchSeconds);
          }
        })
        .catch(() => {});
    },
    [lessonId]
  );

  const flush = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    const latest = latestRef.current;
    if (latest && dirtyRef.current) sendProgress(latest.position, latest.duration);
  }, [sendProgress]);

  const handleProgress = useCallback(
    (currentTime: number, duration: number) => {
      peakPlaybackRef.current = Math.max(peakPlaybackRef.current, currentTime);
      latestRef.current = { position: currentTime, duration };
      dirtyRef.current = true;
      onProgressCallback?.(currentTime, duration);

      if (Date.now() - lastSentAtRef.current >= SAVE_INTERVAL_MS) {
        flush();
        return;
      }
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(flush, TRAILING_SAVE_MS);
    },
    [flush, onProgressCallback]
  );

  // Start a fresh interval for each lesson so the first report does not save immediately.
  useEffect(() => {
    lastSentAtRef.current = Date.now();
    dirtyRef.current = false;
    latestRef.current = null;
  }, [lessonId]);

  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", flush);
      // Leaving the lesson inside the app: save where the learner stopped.
      flush();
    };
  }, [flush]);

  if (!children || !isValidElement(children)) {
    return <>{children}</>;
  }

  const child = children as ReactElement<Record<string, unknown>>;
  return cloneElement(child, {
    initialTime: initialTime > 0 ? initialTime : undefined,
    onProgress: handleProgress,
  });
}
