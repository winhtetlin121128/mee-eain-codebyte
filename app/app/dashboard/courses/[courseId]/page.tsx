import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { courses, enrollments } from "@/db/schema";
import { CourseDetail } from "@/components/course-detail";
import { requireRole } from "@/lib/guards";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({ params }: { params: Promise<{ courseId: string }> }) {
  const user = await requireRole("user");
  const { courseId } = await params;
  const parsedId = z.string().uuid().safeParse(courseId);
  if (!parsedId.success) notFound();
  const db = getDb();
  const course = (await db.select().from(courses).where(and(eq(courses.id, parsedId.data), eq(courses.isPublished, true), eq(courses.isApproved, true))).limit(1))[0];
  if (!course) notFound();
  const enrollment = (await db.select({ progress: enrollments.progress, watchedSeconds: enrollments.watchedSeconds, completedParts: enrollments.completedParts, xpAwarded: enrollments.xpAwarded, lastPositionSeconds: enrollments.lastPositionSeconds }).from(enrollments).where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, course.id))).limit(1))[0] ?? null;
  return <CourseDetail course={{ id: course.id, title: course.title, description: course.description, level: course.level, lessonsCount: course.lessonsCount, videoUrl: course.videoUrl, videoDurationSeconds: course.videoDurationSeconds, lessonChapters: course.lessonChapters }} initialEnrollment={enrollment} />;
}
