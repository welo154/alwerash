import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NOINDEX, pageMetadata } from "@/lib/seo";
import { LibraryBooksView } from "@/components/library/category/LibraryBooksView";
import { LibraryArticlesView, LibraryPodcastsView } from "@/components/library/category/LibraryMediaCategoryView";
import { getLibraryCategoryBySlug, isLibraryCategoryLive } from "@/components/library/library-categories";

const pangeaFont =
  '"FwTRIAL Pangea VAR", var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif';

function LibraryCategoryPlaceholder({ title }: { title: string }) {
  return (
    <div className="min-w-0 px-[27px] py-12">
      <h1
        className="m-0 text-black"
        style={{
          fontFamily: pangeaFont,
          fontSize: "36px",
          fontStyle: "normal",
          fontWeight: 400,
          lineHeight: "120%",
        }}
      >
        {title}
      </h1>
      <p
        className="mt-8 max-w-xl text-[20px] leading-relaxed text-black/60"
        style={{ fontFamily: pangeaFont }}
      >
        This section is coming soon.
      </p>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const category = getLibraryCategoryBySlug((await params).slug);
  if (!category) return { title: "Section not found", robots: NOINDEX };
  if (!isLibraryCategoryLive(category)) return { title: category.label, robots: NOINDEX };
  return pageMetadata({
    title: `Design Library: ${category.label}`,
    description: `${category.label} of the Alwerash design library, for designers who want to keep learning.`,
    path: `/library/categories/${category.slug}`,
  });
}

export default async function LibraryCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getLibraryCategoryBySlug(slug);
  if (!category) notFound();

  if (slug === "book-section") return <LibraryBooksView />;
  if (slug === "podcasts-section") return <LibraryPodcastsView />;
  if (slug === "articles-section") return <LibraryArticlesView />;

  return <LibraryCategoryPlaceholder title={category.label} />;
}
