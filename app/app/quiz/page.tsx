import CareerQuiz from "@/components/CareerQuiz";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { courses, enrollments } from "@/db/schema";
import { learningBooks } from "@/data/books";
import { withLocalCareerCourses } from "@/lib/career-roadmap-catalog";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function QuizPage() {
  const user = await requireRole("user");
  const db = getDb();
  const [courseRows, enrollmentRows] = await Promise.all([
    db.select({ id: courses.id, title: courses.title, description: courses.description, videoUrl: courses.videoUrl, imageUrl: courses.imageUrl, courseLogoUrl: courses.courseLogoUrl, techSlug: courses.techSlug, platformLogoUrl: courses.platformLogoUrl, platformDomain: courses.platformDomain }).from(courses).where(and(eq(courses.isPublished, true), eq(courses.isApproved, true))),
    db.select({ courseId: enrollments.courseId, progress: enrollments.progress }).from(enrollments).where(eq(enrollments.userId, user.id)),
  ]);
  return <CareerQuiz courses={withLocalCareerCourses(courseRows)} books={learningBooks} completedCourseIds={enrollmentRows.filter((item) => item.progress >= 100).map((item) => item.courseId)} />;
}
