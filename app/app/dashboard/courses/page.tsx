import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { courses, enrollments } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { CourseList } from "@/components/course-list";
export const dynamic = "force-dynamic";
export default async function CoursesPage() { const user = await requireRole("user"); const db = getDb(); const all = await db.select().from(courses).where(eq(courses.isPublished, true)); const own = await db.select().from(enrollments).where(eq(enrollments.userId, user.id)); return <CourseList courses={all.filter((course) => course.isApproved)} enrollments={own} />; }
