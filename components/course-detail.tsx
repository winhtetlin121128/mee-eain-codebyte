"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { enroll } from "@/lib/actions/user";
import { CourseVideo } from "@/components/course-video";

type Course = { id: string; title: string; description: string; level: string; lessonsCount: number; videoUrl: string | null; videoDurationSeconds: number | null };
export function CourseDetail({ course, initialEnrollment }: { course: Course; initialEnrollment: { progress: number; watchedSeconds: number; completedParts: number[]; xpAwarded: number; lastPositionSeconds: number | null } | null }) {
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
        {enrollment ? course.videoUrl ? <CourseVideo course={course} initialWatched={enrollment.watchedSeconds} initialProgress={enrollment.progress} initialCompletedParts={enrollment.completedParts} initialXpAwarded={enrollment.xpAwarded} initialPositionSeconds={enrollment.lastPositionSeconds ?? 0} onProgress={(result) => setEnrollment((current) => current ? { ...current, progress: result.progress, watchedSeconds: result.watchedSeconds, completedParts: result.completedParts, xpAwarded: result.xpAwarded } : current)} /> : <section className="panel course-video-unavailable"><h2 className="card-title">Video coming soon</h2><p className="muted">This course does not have a video lesson yet.</p></section> : <section className="panel course-video-locked"><span className="badge">{course.level} · {course.lessonsCount} lessons</span><h2 className="card-title">Ready to start learning?</h2><p className="muted">Enroll to watch the lesson and track your progress.</p><button className="button button-primary" disabled={busy} onClick={startLearning}>{busy ? "Enrolling…" : "Enroll in course"}</button>{error && <p role="alert" className="course-error">{error}</p>}</section>}
        {!enrollment && <section className="lesson-parts course-outline"><div className="row lesson-parts-heading"><h2 className="card-title">Lesson parts</h2><p className="muted">The video is divided into {course.lessonsCount} parts.</p></div><ol className="lesson-parts-list">{Array.from({ length: Math.min(100, course.lessonsCount) }, (_, index) => <li className="lesson-part" key={index}><span className="lesson-part-number">{String(index + 1).padStart(2, "0")}</span><span className="lesson-part-copy"><strong>Part {index + 1}</strong><small>Enroll to track completion and earn XP</small></span></li>)}</ol></section>}
        <section className="course-detail-description"><h1 className="page-title">{course.title}</h1><div className="row"><span className="badge">{course.level}</span><span className="muted">{course.lessonsCount} {course.lessonsCount === 1 ? "lesson" : "lessons"}</span></div><p className="course-description-text">{course.description}</p></section>
      </main>
      <aside className="panel course-detail-sidebar stack"><p className="eyebrow">Course overview</p><h2 className="card-title">What you’ll learn</h2><p className="muted">Follow the lesson at your own pace. Finished parts are saved, and each earns XP up to 100 XP for this video.</p><div className="course-detail-stat"><span className="muted">Level</span><strong>{course.level}</strong></div><div className="course-detail-stat"><span className="muted">Lesson parts</span><strong>{course.lessonsCount}</strong></div>{enrollment ? <><div className="course-detail-stat"><span className="muted">Your progress</span><strong>{enrollment.progress}%</strong></div><div className="course-detail-stat"><span className="muted">Parts finished</span><strong>{enrollment.completedParts.length} / {course.lessonsCount}</strong></div><div className="course-detail-stat"><span className="muted">XP earned</span><strong>{enrollment.xpAwarded} / 100</strong></div></> : <span className="badge">Not enrolled</span>}</aside>
    </div>
  </div>;
}
