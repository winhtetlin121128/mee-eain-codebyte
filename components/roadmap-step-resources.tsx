import { CourseIcon } from "@/components/course-icon";
import { CourseSourceBadge } from "@/components/course-source-badge";
import { getResourcesForStep, type RoadmapBook, type RoadmapCourse, type RoadmapLearningStyle } from "@/lib/matchStepResources";
import type { RoadmapStep } from "@/lib/matchStepResources";
import styles from "@/components/career-roadmap.module.css";

export function RoadmapStepResources({ step, courses, books, learningStyle }: { step: RoadmapStep; courses: RoadmapCourse[]; books: RoadmapBook[]; learningStyle: RoadmapLearningStyle }) {
  const { resources, fallbacks, hasDirectMatch } = getResourcesForStep(step, courses, books, learningStyle);
  return <div className={styles.resources}>
    {resources.map((resource) => {
      const item = resource.kind === "course" ? resource.course : resource.book;
      const sourceUrl = resource.kind === "course" ? resource.course.videoUrl : resource.book.fileUrl;
      return <article className={styles.resourceCard} key={resource.id}>
        <div className={styles.resourceIdentity}>
          <CourseIcon title={item.title} description={item.description} imageUrl={resource.kind === "course" ? resource.course.imageUrl : null} sourceUrl={sourceUrl} courseLogoUrl={resource.kind === "course" ? resource.course.courseLogoUrl : null} techSlug={resource.kind === "course" ? resource.course.techSlug : null} platformLogoUrl={resource.kind === "course" ? resource.course.platformLogoUrl : null} platformDomain={resource.kind === "course" ? resource.course.platformDomain : null} className={styles.courseMark} />
          <div className={styles.resourceText}><strong>{resource.title}</strong><span>{resource.description}</span></div>
        </div>
        <div className={styles.resourceFooter}><span className={styles.formatPill} data-format={resource.kind}>{resource.format}</span><CourseSourceBadge title={item.title} url={sourceUrl} platformLogoUrl={resource.kind === "course" ? resource.course.platformLogoUrl : undefined} platformDomain={resource.kind === "course" ? resource.course.platformDomain : undefined} compact /><a href={resource.href} className={styles.studyButton} target={resource.kind === "course" && resource.external ? "_blank" : undefined} rel={resource.kind === "course" && resource.external ? "noreferrer" : undefined}> {resource.kind === "book" ? "Read PDF" : "Study"} →</a></div>
      </article>;
    })}
    {fallbacks.map((fallback) => <article className={`${styles.resourceCard} ${styles.fallbackCard}`} key={fallback.id}>
      <div className={styles.fallbackIcon} aria-hidden="true">{fallback.type === "practice" ? "▣" : fallback.type === "documentation" ? "⌘" : "▶"}</div>
      <div className={styles.resourceText}><strong>{fallback.title}</strong><span>{fallback.description ?? "A guided reference for this roadmap step."}</span></div>
      <span className={styles.formatPill} data-format={fallback.type}>{fallback.type === "practice" ? "Hands-On Practice" : fallback.type === "documentation" ? "Official Guide" : "YouTube Search"}</span>
      {fallback.url && <a className={styles.studyButton} href={fallback.url} target="_blank" rel="noreferrer">Open →</a>}
    </article>)}
    {!hasDirectMatch && <p className={styles.fallbackHint}>No matching course is in the library yet. Use the practice mission and guide above to keep moving.</p>}
  </div>;
}
