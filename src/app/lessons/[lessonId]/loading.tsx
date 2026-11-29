export default function LessonWatchLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-4 p-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="motion-skeleton h-9 w-64 rounded" />
      <div className="motion-skeleton aspect-video rounded-2xl" />
      <div className="motion-skeleton h-4 w-48 rounded" />
    </div>
  );
}
