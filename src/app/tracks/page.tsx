// file: src/app/tracks/page.tsx
import { pageMetadata } from "@/lib/seo";
import { publicListTracks } from "@/server/content/public.service";

// Rendered per request so a deploy never bakes in an empty catalog; the data
// itself is cached (unstable_cache, tag "public-catalog") for 60 seconds.
export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Design Learning Tracks",
  description:
    "Follow a structured track in graphic design, motion, UI/UX and more, from the foundations to portfolio-ready projects.",
  path: "/tracks",
});

export default async function TracksPage() {
  const tracks = await publicListTracks();

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Tracks</h1>
      <ul className="space-y-2">
        {tracks.map((t) => (
          <li key={t.id} className="rounded border p-3">
            <a className="underline" href={`/tracks/${t.slug}`}>
              {t.title}
            </a>
            {t.description ? <p className="text-sm mt-1">{t.description}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}