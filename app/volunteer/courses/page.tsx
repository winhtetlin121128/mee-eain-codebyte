import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { courses } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { submitVolunteerCourse } from "@/lib/actions/community";

export const dynamic = "force-dynamic";
function chapterTime(seconds: number) { const hours = Math.floor(seconds / 3600); const minutes = Math.floor((seconds % 3600) / 60); return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}` : `${minutes}:${String(seconds % 60).padStart(2, "0")}`; }

export default async function VolunteerCoursesPage() {
  const user = await requireRole("volunteer");
  const rows = await getDb().select().from(courses).where(eq(courses.submittedById, user.id)).orderBy(desc(courses.createdAt));
  return <>
    <p className="eyebrow">Volunteer workspace</p><h1 className="page-title">Course submissions</h1>
    <section className="panel" style={{ margin: "20px 0" }}>
      <h2 className="card-title">Submit a course</h2>
      <p className="muted">When YouTube chapter import is configured, we’ll read chapter titles from the video description. Otherwise, add one timestamp and title per line below. An admin will review your course before it appears in the learner catalog.</p>
      <form action={submitVolunteerCourse} className="stack">
        <label><span className="label">Course title</span><input className="input" name="title" required maxLength={140} /></label>
        <label><span className="label">Description</span><textarea className="textarea" name="description" required /></label>
        <label><span className="label">YouTube video link</span><input className="input" name="videoUrl" type="url" placeholder="https://www.youtube.com/watch?v=…" required /></label>
        <label><span className="label">Chapter list (fallback)</span><textarea className="textarea chapter-input" name="lessonChapters" placeholder={"00:00 What is Python?\n04:16 Installing Python\n12:30 Variables and data types"} /></label>
        <p className="muted">Use one timestamp and title per line. Start at 00:00. Example chapter lines become clickable lesson parts.</p>
        <label><span className="label">Level</span><select className="select" name="level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
        <button className="button button-primary">Send for review</button>
      </form>
    </section>
    <h2 className="card-title">Your submissions</h2>
    <div className="stack">{rows.map((course) => <article className="panel" key={course.id}>
      <div className="row" style={{ justifyContent: "space-between" }}><h3 className="card-title">{course.title}</h3><span className="badge">{course.isApproved ? "Approved" : course.isRejected ? "Not approved" : "Awaiting review"}</span></div>
      <p className="muted">{course.level} · {course.lessonsCount} lessons</p><p>{course.description}</p>
      {course.lessonChapters.length > 0 && <ol className="submission-chapter-list">{course.lessonChapters.map((chapter, index) => <li key={`${chapter.startSeconds}-${index}`}><span>{chapterTime(chapter.startSeconds)}</span> {chapter.title}</li>)}</ol>}
    </article>)}{!rows.length && <p className="muted">You haven’t submitted a course yet.</p>}</div>
  </>;
}
