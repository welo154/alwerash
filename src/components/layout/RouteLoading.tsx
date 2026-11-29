/**
 * Shown by route `loading.tsx` files so a click swaps pages before the server
 * data arrives. The placeholders shimmer in reading direction (`.motion-skeleton`
 * in src/app/motion.css) and stay still for reduced motion.
 */
export function RouteLoading({ variant = "page" }: { variant?: "page" | "cards" }) {
  return (
    <div
      className="motion-enter min-h-screen bg-white px-6 pt-10 lg:px-[120px]"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading…</span>
      <div className="motion-skeleton h-8 w-56 rounded-lg" />
      <div className="motion-skeleton mt-3 h-4 w-80 max-w-full rounded" />
      {variant === "cards" ? (
        <div className="mt-10 flex flex-wrap gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="motion-skeleton h-[300px] w-[315px] rounded-[50px]" />
          ))}
        </div>
      ) : (
        <div className="motion-skeleton mt-10 aspect-video w-full max-w-5xl rounded-3xl" />
      )}
    </div>
  );
}
