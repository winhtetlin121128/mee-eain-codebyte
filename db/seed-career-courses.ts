import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { getCourseBrandMetadata } from "../lib/course-brand";
import careerCourses from "../data/career-courses.json";
import * as schema from "./schema";

config({ path: ".env.local" });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is missing from .env.local.");

const db = drizzle(neon(databaseUrl), { schema });

async function main() {
  const inserted = await db.insert(schema.courses).values(careerCourses.map((course) => ({
      title: course.title,
      description: course.description,
      level: course.level,
      lessonsCount: 1,
      videoUrl: course.url,
      ...getCourseBrandMetadata(course.title, course.description, course.url),
      isPublished: true,
      isApproved: true,
    }))).onConflictDoUpdate({ target: schema.courses.title, set: { courseLogoUrl: sql`excluded.course_logo_url`, techSlug: sql`excluded.tech_slug`, platformLogoUrl: sql`excluded.platform_logo_url`, platformDomain: sql`excluded.platform_domain` } }).returning({ id: schema.courses.id });

  console.log(`Synced official logo metadata for ${inserted.length} career course resources.`);
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Career course import failed.");
  process.exitCode = 1;
});
