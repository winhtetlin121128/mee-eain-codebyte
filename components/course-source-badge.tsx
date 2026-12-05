import { getCoursePlatform } from "@/lib/course-catalog";

export function CourseSourceBadge({ title, url, compact = false }: { title: string; url?: string | null; compact?: boolean }) {
  const source = getCoursePlatform(title, url);
  return <span className={`course-source-badge course-source-${source.kind}${compact ? " is-compact" : ""}`} title={`Opens on ${source.label}`}>
    {source.kind === "video" ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.4v9.2L12.5 8 5 3.4Z" /></svg> : source.kind === "resource" ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.2 2.5h4.3v4.3M13.2 2.8 7 9M6.2 3.5H3.5v9h9V9.8" /></svg> : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3.5h10v9H3zM5 6h6M5 8.5h6M5 11h3" /></svg>}
    <span>{source.label}</span>
  </span>;
}
