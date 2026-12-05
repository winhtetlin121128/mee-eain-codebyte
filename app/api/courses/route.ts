import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { courses } from "@/db/schema";
import { getSession } from "@/lib/session";
import { getCourseBrandMetadata } from "@/lib/course-brand";

export const dynamic = "force-dynamic";

const courseInput = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(2000).default(""),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
  lessonsCount: z.number().int().min(1).max(100).default(1),
  videoUrl: z.union([z.string().url().refine((url) => url.startsWith("https://")), z.literal("")]).default(""),
  imageUrl: z.union([z.string().url().refine((url) => url.startsWith("https://")), z.literal("")]).default(""),
});

export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in to view courses." }, { status: 401 });
  const db = getDb();
  const rows = session.user.role === "admin"
    ? await db.select().from(courses)
    : await db.select().from(courses).where(and(eq(courses.isPublished, true), eq(courses.isApproved, true)));
  return Response.json(rows.map((course) => {
    const detected = getCourseBrandMetadata(course.title, course.description, course.videoUrl);
    return { ...course, courseLogoUrl: course.courseLogoUrl ?? detected.courseLogoUrl, techSlug: course.techSlug ?? detected.techSlug, platformLogoUrl: course.platformLogoUrl ?? detected.platformLogoUrl, platformDomain: course.platformDomain ?? detected.platformDomain };
  }));
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in to add a course." }, { status: 401 });
  if (session.user.role !== "admin") return Response.json({ error: "Admin access is required to publish a course." }, { status: 403 });

  try {
    const data = courseInput.parse(await request.json());
    const brand = getCourseBrandMetadata(data.title, data.description, data.videoUrl || null);
    const [course] = await getDb().insert(courses).values({
      title: data.title,
      description: data.description,
      level: data.level,
      lessonsCount: data.lessonsCount,
      videoUrl: data.videoUrl || null,
      imageUrl: data.imageUrl || null,
      ...brand,
      isPublished: true,
      isApproved: true,
    }).returning();
    return Response.json(course, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "Check the course title, level, URL, and lesson count." }, { status: 400 });
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") return Response.json({ error: "A course with that title already exists." }, { status: 409 });
    console.error("Course API create failed", error);
    return Response.json({ error: "Could not create the course." }, { status: 500 });
  }
}
