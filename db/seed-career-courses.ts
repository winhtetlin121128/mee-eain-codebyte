import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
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
      isPublished: true,
      isApproved: true,
    }))).onConflictDoNothing({ target: schema.courses.title }).returning({ id: schema.courses.id });

  console.log(`Created ${inserted.length} career course resources; ${careerCourses.length - inserted.length} already existed.`);
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Career course import failed.");
  process.exitCode = 1;
});
