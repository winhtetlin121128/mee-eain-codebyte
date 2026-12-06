import { getYouTubeVideoId } from "@/lib/course-resource";
import { slugify } from "@/data/careerRoadmaps.js";

export type RoadmapCourse = {
  id: string;
  title: string;
  description: string;
  videoUrl?: string | null;
  imageUrl?: string | null;
  courseLogoUrl?: string | null;
  techSlug?: string | null;
  platformLogoUrl?: string | null;
  platformDomain?: string | null;
  href?: string;
  external?: boolean;
};

export type RoadmapBook = { id: string; title: string; description: string; fileUrl: string; category?: string };
export type RoadmapLearningStyle = "video" | "reading" | "both";

type RoadmapFallback = { id: string; type: string; title: string; description?: string; url?: string };
type RoadmapStepMatch = { recommendedCourseSlugs?: string[]; keywords?: string[]; fallbackResources?: RoadmapFallback[] };

export type RoadmapStep = { recommendedCourseSlugs: string[]; keywords: string[]; fallbackResources: RoadmapFallback[]; id: string; stepNumber: number; stageNumber: number; stageTitle: string; title: string; description: string; estimatedDuration: string; skills: string[]; milestoneCheck: string };

const normalized = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();

function matchScore(item: { id: string; title: string; description: string }, step: RoadmapStepMatch) {
  const title = normalized(item.title);
  const details = normalized(`${item.title} ${item.description}`);
  const itemSlug = slugify(item.title);
  const explicit = (step.recommendedCourseSlugs ?? []).some((slug) => item.id === slug || itemSlug.includes(slug) || slug.includes(itemSlug));
  if (explicit) return 100;
  const usefulWords = (step.keywords ?? []).map(normalized).filter((word) => word.length > 2);
  const hits = usefulWords.reduce((count, word) => count + (details.includes(word) ? 1 : 0), 0);
  const titleHits = usefulWords.reduce((count, word) => count + (title.includes(word) ? 1 : 0), 0);
  return hits ? titleHits * 4 + hits : 0;
}

/** Matches a roadmap step to the app's course catalog and reading library. */
export function getResourcesForStep(step: RoadmapStepMatch, allCourses: RoadmapCourse[], books: RoadmapBook[], learningStyle: RoadmapLearningStyle = "both") {
  const courses = allCourses
    .map((course) => ({ course, score: matchScore(course, step) }))
    .filter(({ score }) => score > 0)
    .map(({ course, score }) => ({
      id: `course-${course.id}`,
      kind: "course" as const,
      title: course.title,
      description: course.description,
      href: course.href ?? `/app/dashboard/courses/${course.id}`,
      external: course.external ?? false,
      format: getYouTubeVideoId(course.videoUrl ?? null) ? "YouTube Video" : "Course Resource",
      score,
      course,
    }));
  const reading = books
    .map((book) => ({ book, score: matchScore(book, step) }))
    .filter(({ score }) => score > 0)
    .map(({ book, score }) => ({
      id: `book-${book.id}`,
      kind: "book" as const,
      title: book.title,
      description: book.description,
      href: `/app/dashboard/courses/read/${book.id}`,
      format: "PDF Guide",
      score,
      book,
    }));

  const sort = (a: { score: number }, b: { score: number }) => b.score - a.score;
  courses.sort((a, b) => {
    if (learningStyle === "video") {
      const aVideo = a.format === "YouTube Video" ? 1 : 0;
      const bVideo = b.format === "YouTube Video" ? 1 : 0;
      if (aVideo !== bVideo) return bVideo - aVideo;
    }
    return sort(a, b);
  });
  reading.sort(sort);
  const prioritized = learningStyle === "reading" ? [...reading, ...courses] : learningStyle === "video" ? [...courses, ...reading] : [...courses, ...reading];
  return {
    resources: prioritized.slice(0, 4),
    fallbacks: (step.fallbackResources ?? []).filter((resource) => resource.type !== "practice" || !prioritized.some((item) => item.score >= 12)),
    hasDirectMatch: prioritized.length > 0,
  };
}
