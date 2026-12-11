"use client";
import Link from "next/link";
import { CourseIcon } from "@/components/course-icon";
import { CourseSourceBadge } from "@/components/course-source-badge";
import { useState } from "react";
import type { LearningBook } from "@/data/books";

type Course = { id: string; title: string; description: string; level: string; lessonsCount: number; imageUrl: string | null; videoUrl: string | null; courseLogoUrl: string | null; techSlug: string | null; platformLogoUrl: string | null; platformDomain: string | null };
type Enrollment = { courseId: string; progress: number };
type ReadingProgress = { bookId: string; readSeconds: number; xpAwarded: number };

function formatReadTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes} min`;
}

export function CourseList({ courses, enrollments, books, readingProgress }: { courses: Course[]; enrollments: Enrollment[]; books: LearningBook[]; readingProgress: ReadingProgress[] }) {
  const [mode, setMode] = useState<"watch" | "read">("watch");
  const enrollmentByCourse = new Map(enrollments.map((enrollment) => [enrollment.courseId, enrollment]));
  const readingByBook = new Map(readingProgress.map((progress) => [progress.bookId, progress]));

  return <div className="course-catalog">
    <header className="course-catalog-hero">
      <div className="course-catalog-copy">
        <p className="eyebrow">Keep growing</p>
        <h1>Learning library</h1>
        <p>Watch a course or read a book. Your learning time earns XP as you go.</p>
      </div>
    </header>

    <div className="course-library-switch" role="group" aria-label="Choose a learning format">
      <button type="button" aria-pressed={mode === "watch"} className={mode === "watch" ? "is-active" : ""} onClick={() => setMode("watch")}><span aria-hidden="true">▶</span> Watch <small>{courses.length}</small></button>
      <button type="button" aria-pressed={mode === "read"} className={mode === "read" ? "is-active" : ""} onClick={() => setMode("read")}><span aria-hidden="true">▤</span> Read <small>{books.length}</small></button>
    </div>

    {mode === "watch" ? <>
    <div className="course-catalog-grid">
      {courses.map((course) => {
        const enrollment = enrollmentByCourse.get(course.id);
        const progress = Math.max(0, Math.min(100, enrollment?.progress ?? 0));
        return <Link className="course-catalog-card" href={`/app/dashboard/courses/${course.id}`} key={course.id}>
          <div className="course-catalog-card-top">
            <CourseIcon title={course.title} description={course.description} imageUrl={course.imageUrl} sourceUrl={course.videoUrl} courseLogoUrl={course.courseLogoUrl} techSlug={course.techSlug} platformLogoUrl={course.platformLogoUrl} platformDomain={course.platformDomain} className="course-catalog-icon" />
            <div className="course-catalog-card-status">
              <span className="course-level-tag">{course.level}</span>
              {enrollment && <span className="course-learning-tag">Currently learning</span>}
            </div>
          </div>
          <h2>{course.title}</h2>
          <p className="course-catalog-description">{course.description}</p>
          <div className="course-progress-heading"><span className="course-source-summary"><CourseSourceBadge title={course.title} url={course.videoUrl} platformLogoUrl={course.platformLogoUrl} platformDomain={course.platformDomain} compact /><span>· {course.lessonsCount} {course.lessonsCount === 1 ? "lesson" : "lessons"}</span></span><span>{enrollment ? `${progress}% COMPLETE` : "NEW PATH"}</span></div>
          <div className="course-catalog-progress" role="progressbar" aria-label={`${course.title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div>
          <span className="course-catalog-action">{enrollment ? "Continue learning" : "View course"}<span aria-hidden="true"> →</span></span>
        </Link>;
      })}
      {!courses.length && <p className="course-catalog-empty">No courses are available yet. Check back soon for a new learning path.</p>}
    </div>
    </> : <>
      <div className="course-read-heading"><div><p className="eyebrow">The reading room</p><h2>Books for your next chapter</h2><p>Read at your own pace. Active reading time is saved automatically.</p></div><span className="course-read-xp">✦ 1 XP / min <small>100 XP max per book</small></span></div>
      <div className="course-catalog-grid course-book-grid">
        {books.map((book, index) => {
          const progress = readingByBook.get(book.id);
          return <Link className="course-book-card" href={`/app/dashboard/courses/read/${book.id}`} key={book.id}>
            <div className={`course-book-cover course-book-cover-${index % 6}`}><span className="course-book-cover-mark">{book.title.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").slice(0, 2)}</span><span className="course-book-cover-label">MEE-EAIN<br />READING ROOM</span><span className="course-book-pixel-star" aria-hidden="true">✦</span></div>
            <div className="course-book-copy"><span className="course-book-category">{book.category}</span><h3>{book.title}</h3><p>{book.description}</p><div className="course-book-metrics"><span>◷ {formatReadTime(progress?.readSeconds ?? 0)} read</span><strong>✦ {progress?.xpAwarded ?? 0} / 100 XP</strong></div><div className="course-catalog-progress" role="progressbar" aria-label={`${book.title} reading time XP`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress?.xpAwarded ?? 0}><span style={{ width: `${progress?.xpAwarded ?? 0}%` }} /></div><span className="course-catalog-action">{progress?.readSeconds ? "Continue reading" : "Open book"}<span aria-hidden="true"> →</span></span></div>
          </Link>;
        })}
      </div>
    </>}
  </div>;
}
