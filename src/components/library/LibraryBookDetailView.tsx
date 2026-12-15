import { publicListStudentStories } from "@/server/content/student-stories.service";
import { LibraryBookDetail } from "./detail/LibraryBookDetail";
import type { LibraryBook } from "./library-books";

export async function LibraryBookDetailView({ book }: { book: LibraryBook }) {
  const studentStories = await publicListStudentStories();
  return <LibraryBookDetail book={book} studentCards={studentStories} />;
}
