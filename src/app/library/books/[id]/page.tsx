import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LibraryBookDetailView } from "@/components/library/LibraryBookDetailView";
import { NOINDEX, pageMetadata } from "@/lib/seo";
import { getLibraryBookById } from "@/components/library/library-books";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const book = getLibraryBookById(id);
  if (!book) return { title: "Book not found", robots: NOINDEX };
  return pageMetadata({
    title: `${book.title} (Book)`,
    description: book.description,
    path: `/library/books/${book.id}`,
    image: book.imageSrc,
  });
}

export default async function LibraryBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const book = getLibraryBookById(id);
  if (!book) notFound();

  return <LibraryBookDetailView book={book} />;
}
