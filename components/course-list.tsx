import Link from "next/link";
import { CourseIcon } from "@/components/course-icon";
import { CourseSourceBadge } from "@/components/course-source-badge";

type Course = { id: string; title: string; description: string; level: string; lessonsCount: number; imageUrl: string | null; videoUrl: string | null; courseLogoUrl: string | null; techSlug: string | null; platformLogoUrl: string | null; platformDomain: string | null };
type Enrollment = { courseId: string; progress: number };

export function CourseList({ courses, enrollments }: { courses: Course[]; enrollments: Enrollment[] }) {
  const enrollmentByCourse = new Map(enrollments.map((enrollment) => [enrollment.courseId, enrollment]));

  return <div className="course-catalog">
    <header className="course-catalog-hero">
      <div className="course-catalog-copy">
        <p className="eyebrow">Keep growing</p>
        <h1>Courses</h1>
        <p>Choose a path, learn by building, and keep your momentum.</p>
      </div>
    </header>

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
  </div>;
}
