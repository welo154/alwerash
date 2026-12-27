import { pageMetadata } from "@/lib/seo";
import { LibraryHomeView } from "@/components/library/home/LibraryHomeView";

export const metadata = pageMetadata({
  title: "Design Library: Books, Articles and Podcasts",
  description:
    "Books, articles and podcasts for designers, collected by Alwerash.",
  path: "/library",
});

export default function LibraryPage() {
  return <LibraryHomeView />;
}
