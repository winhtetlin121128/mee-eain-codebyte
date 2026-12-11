import localCourses from "@/data/career-courses.json";
import type { RoadmapCourse } from "@/lib/matchStepResources";
import { slugify } from "@/data/careerRoadmaps.js";

type LocalCourse = { title: string; description: string; url: string };
const normalizedTitle = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Include local course links only when no matching database record is published. */
export function withLocalCareerCourses(databaseCourses: RoadmapCourse[]): RoadmapCourse[] {
  const existing = new Set(databaseCourses.map((course) => normalizedTitle(course.title)));
  const fallbacks = (localCourses as LocalCourse[]).filter((course) => !existing.has(normalizedTitle(course.title))).map((course) => ({
    id: `local-${slugify(course.title)}`,
    title: course.title,
    description: course.description,
    videoUrl: course.url,
    href: course.url,
    external: true,
  }));
  return [...databaseCourses, ...fallbacks];
}
