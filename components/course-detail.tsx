"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { enroll } from "@/lib/actions/user";
import { CourseVideo } from "@/components/course-video";

type Course = { id: string; title: string; description: string; level: string; lessonsCount: number; videoUrl: string | null; videoDurationSeconds: number | null };
export function CourseDetail({ course, initialEnrollment }: { course: Course; initialEnrollment: { progress: number; watchedSeconds: number } | null }) {
  const [enrollment, setEnrollment] = useState(initialEnrollment); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const router = useRouter();
  async function startLearning() {
    setBusy(true); setError("");
    try { await enroll(course.id); setEnrollment({ progress: 0, watchedSeconds: 0 }); router.refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not enroll in this course."); }
    finally { setBusy(false); }
  }
  return <div className="course-detail-page">
    <Link className="course-back-link" href="/app/dashboard/courses">← All courses</Link>
    <div className="course-detail-layout">
      <main className="course-detail-main">
        {enrollment ? course.videoUrl ? <CourseVideo course={course} initialWatched={enrollment.watchedSeconds} initialProgress={enrollment.progress} /> : <section className="panel course-video-unavailable"><h2 className="card-title">Video coming soon</h2><p className="muted">This course does not have a video lesson yet.</p></section> : <section className="panel course-video-locked"><span className="badge">{course.level} · {course.lessonsCount} lessons</span><h2 className="card-title">Ready to start learning?</h2><p className="muted">Enroll to watch the lesson and track your progress.</p><button className="button button-primary" disabled={busy} onClick={startLearning}>{busy ? "Enrolling…" : "Enroll in course"}</button>{error && <p role="alert" className="course-error">{error}</p>}</section>}
        <section className="course-detail-description"><h1 className="page-title">{course.title}</h1><div className="row"><span className="badge">{course.level}</span><span className="muted">{course.lessonsCount} {course.lessonsCount === 1 ? "lesson" : "lessons"}</span></div><p className="course-description-text">{course.description}</p></section>
      </main>
      <aside className="panel course-detail-sidebar stack"><p className="eyebrow">Course overview</p><h2 className="card-title">What you’ll learn</h2><p className="muted">Follow the lesson at your own pace. Your watched time and completion percentage are saved as you learn.</p><div className="course-detail-stat"><span className="muted">Level</span><strong>{course.level}</strong></div><div className="course-detail-stat"><span className="muted">Lessons</span><strong>{course.lessonsCount}</strong></div>{enrollment ? <div className="course-detail-stat"><span className="muted">Your progress</span><strong>{enrollment.progress}%</strong></div> : <span className="badge">Not enrolled</span>}</aside>
    </div>
  </div>;
}
