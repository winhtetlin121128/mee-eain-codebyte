"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { enroll } from "@/lib/actions/user";
import { CourseVideo } from "@/components/course-video";
import { getYouTubeVideoId } from "@/lib/course-resource";

type Course = { id: string; title: string; description: string; level: string; lessonsCount: number; videoUrl: string | null; videoDurationSeconds: number | null; lessonChapters: Array<{ title: string; startSeconds: number }> };
function formatChapterTime(seconds: number) { const hours = Math.floor(seconds / 3600); const minutes = Math.floor((seconds % 3600) / 60); return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}` : `${minutes}:${String(seconds % 60).padStart(2, "0")}`; }
export function CourseDetail({ course, initialEnrollment }: { course: Course; initialEnrollment: { progress: number; watchedSeconds: number; completedParts: number[]; xpAwarded: number; lastPositionSeconds: number | null } | null }) {
  const lessonCount = course.lessonChapters.length || course.lessonsCount;
  const isVideoCourse = Boolean(getYouTubeVideoId(course.videoUrl));
  const hasExternalResource = Boolean(course.videoUrl && !isVideoCourse);
  const [enrollment, setEnrollment] = useState(initialEnrollment); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const router = useRouter();
  async function startLearning() {
    setBusy(true); setError("");
    try { await enroll(course.id); setEnrollment({ progress: 0, watchedSeconds: 0, completedParts: [], xpAwarded: 0, lastPositionSeconds: null }); router.refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not enroll in this course."); }
    finally { setBusy(false); }
  }
  return <div className="course-detail-page">
    <Link className="course-back-link" href="/app/dashboard/courses">← All courses</Link>
    <div className="course-detail-layout">
      <main className="course-detail-main">
        {enrollment ? isVideoCourse ? <CourseVideo course={course} initialWatched={enrollment.watchedSeconds} initialProgress={enrollment.progress} initialCompletedParts={enrollment.completedParts} initialXpAwarded={enrollment.xpAwarded} initialPositionSeconds={enrollment.lastPositionSeconds ?? 0} onProgress={(result) => setEnrollment((current) => current ? { ...current, progress: result.progress, watchedSeconds: result.watchedSeconds, completedParts: result.completedParts, xpAwarded: result.xpAwarded } : current)} /> : hasExternalResource ? <section className="panel course-video-unavailable course-external-resource"><h2 className="card-title">Open the course resource</h2><p className="muted">This course is hosted on an external learning platform. Progress is not tracked for external resources.</p><a className="button button-primary" href={course.videoUrl ?? undefined} target="_blank" rel="noreferrer">Open course resource ↗</a></section> : <section className="panel course-video-unavailable"><h2 className="card-title">Video coming soon</h2><p className="muted">This course does not have a video lesson yet.</p></section> : <section className="panel course-video-locked"><span className="badge">{course.level} · {course.lessonsCount} lessons</span><h2 className="card-title">Ready to start learning?</h2><p className="muted">Enroll to {hasExternalResource ? "open the course resource" : "watch the lesson and track your progress"}.</p><button className="button button-primary" disabled={busy} onClick={startLearning}>{busy ? "Enrolling…" : "Enroll in course"}</button>{error && <p role="alert" className="course-error">{error}</p>}</section>}
        {!enrollment && !hasExternalResource && <section className="lesson-parts course-outline"><div className="row lesson-parts-heading"><h2 className="card-title">Lesson parts</h2><p className="muted">{lessonCount} {isVideoCourse ? "video chapters" : "lesson parts"}</p></div><ol className="lesson-parts-list">{Array.from({ length: Math.min(100, lessonCount) }, (_, index) => { const chapter = course.lessonChapters[index]; return <li className="lesson-part" key={index}><span className="lesson-part-number">{String(index + 1).padStart(2, "0")}</span><span className="lesson-part-copy"><strong>{chapter?.title ?? `Part ${index + 1}`}</strong><small>{chapter ? formatChapterTime(chapter.startSeconds) : "Enroll to track completion and earn XP"}</small></span></li>; })}</ol></section>}
        <section className="course-detail-description"><h1 className="page-title">{course.title}</h1><div className="row"><span className="badge">{course.level}</span><span className="muted">{lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}</span></div><p className="course-description-text">{course.description}</p></section>
      </main>
      <aside className="panel course-detail-sidebar stack"><p className="eyebrow">Course overview</p><h2 className="card-title">What you’ll learn</h2><p className="muted">{hasExternalResource ? "Open the linked course resource and learn at your own pace. External resource progress is not tracked." : "Follow the lesson at your own pace. Finished parts are saved, and each earns XP up to 100 XP for this video."}</p><div className="course-detail-stat"><span className="muted">Level</span><strong>{course.level}</strong></div><div className="course-detail-stat"><span className="muted">Lesson parts</span><strong>{lessonCount}</strong></div>{enrollment && isVideoCourse ? <><div className="course-detail-stat"><span className="muted">Your progress</span><strong>{enrollment.progress}%</strong></div><div className="course-detail-stat"><span className="muted">Parts finished</span><strong>{enrollment.completedParts.length} / {lessonCount}</strong></div><div className="course-detail-stat"><span className="muted">XP earned</span><strong>{enrollment.xpAwarded} / 100</strong></div></> : enrollment ? <div className="course-detail-stat"><span className="muted">Access</span><strong>{hasExternalResource ? "External resource" : "Enrolled"}</strong></div> : <span className="badge">Not enrolled</span>}</aside>
    </div>
  </div>;
}
