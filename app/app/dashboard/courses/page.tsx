import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { bookProgress, courses, enrollments } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { CourseList } from "@/components/course-list";
import { learningBooks } from "@/data/books";
export const dynamic = "force-dynamic";
export default async function CoursesPage() {
  const user = await requireRole("user");
  const db = getDb();
  const all = await db.select().from(courses).where(eq(courses.isPublished, true));
  const own = await db.select().from(enrollments).where(eq(enrollments.userId, user.id));
  const reading = await db.select({ bookId: bookProgress.bookId, readSeconds: bookProgress.readSeconds, xpAwarded: bookProgress.xpAwarded }).from(bookProgress).where(and(eq(bookProgress.userId, user.id), inArray(bookProgress.bookId, learningBooks.map((book) => book.id))));
  return <CourseList courses={all.filter((course) => course.isApproved)} enrollments={own} books={learningBooks} readingProgress={reading} />;
}
