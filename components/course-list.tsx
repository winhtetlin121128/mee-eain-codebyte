import Link from "next/link";

type Course = { id: string; title: string; description: string; level: string; lessonsCount: number; imageUrl: string | null };
type Enrollment = { courseId: string; progress: number };

function courseMark(title: string) {
  const value = title.toLowerCase();
  if (value.includes("python")) return "Py";
  if (value.includes("javascript")) return "JS";
  if (value.includes("machine learning")) return "ML";
  if (value.includes("ai") || value.includes("agentic")) return "AI";
  if (value.includes("html")) return "5";
  if (value.includes("css")) return "#";
  return title.trim().slice(0, 2).toUpperCase() || "✦";
}

export function CourseList({ courses, enrollments }: { courses: Course[]; enrollments: Enrollment[] }) {
  const enrollmentByCourse = new Map(enrollments.map((enrollment) => [enrollment.courseId, enrollment]));

  return <div className="course-catalog">
    <header className="course-catalog-hero">
      <div className="course-catalog-copy">
        <p className="eyebrow">Keep growing</p>
        <h1>Courses</h1>
        <p>Choose a path, learn by building, and keep your momentum.</p>
      </div>
      <img className="course-catalog-mascot" src="/lantern-cat/lantern-cat-frame-01.png" alt="Mee-Eain learning mascot" />
    </header>

    <div className="course-catalog-grid">
      {courses.map((course) => {
        const enrollment = enrollmentByCourse.get(course.id);
        const progress = Math.max(0, Math.min(100, enrollment?.progress ?? 0));
        const discipline = course.title.split(/\s+/).slice(0, 2).join(" ").toUpperCase();
        return <Link className="course-catalog-card" href={`/app/dashboard/courses/${course.id}`} key={course.id}>
          <div className="course-catalog-card-top">
            {course.imageUrl ? <img className="course-catalog-icon course-catalog-icon-image" src={course.imageUrl} alt={`${course.title} icon`} /> : <span className="course-catalog-icon" aria-hidden="true">{courseMark(course.title)}</span>}
            <div className="course-catalog-card-status">
              <span className="course-level-tag">{course.level}</span>
              {enrollment && <span className="course-learning-tag">Currently learning</span>}
            </div>
          </div>
          <h2>{course.title}</h2>
          <p className="course-catalog-description">{course.description}</p>
          <div className="course-progress-heading"><span>{discipline} · {course.lessonsCount} {course.lessonsCount === 1 ? "LESSON" : "LESSONS"}</span><span>{enrollment ? `${progress}% COMPLETE` : "NEW PATH"}</span></div>
          <div className="course-catalog-progress" role="progressbar" aria-label={`${course.title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div>
          <span className="course-catalog-action">{enrollment ? "Continue learning" : "View course"}<span aria-hidden="true"> →</span></span>
        </Link>;
      })}
      {!courses.length && <p className="course-catalog-empty">No courses are available yet. Check back soon for a new learning path.</p>}
    </div>
  </div>;
}
