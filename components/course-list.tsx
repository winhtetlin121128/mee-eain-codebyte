import Link from "next/link";

type Course = { id: string; title: string; description: string; level: string; lessonsCount: number };
type Enrollment = { courseId: string; progress: number };

export function CourseList({ courses, enrollments }: { courses: Course[]; enrollments: Enrollment[] }) {
  return <div className="grid grid-2">{courses.map((course) => {
    const enrollment = enrollments.find((item) => item.courseId === course.id);
    return <Link className="panel course-tile stack" href={`/app/dashboard/courses/${course.id}`} key={course.id}>
      <span className="badge">{course.level} · {course.lessonsCount} lessons</span>
      <h2 className="card-title">{course.title}</h2>
      <p className="muted">{course.description}</p>
      {enrollment ? <><div className="progress" aria-label={`${enrollment.progress}% complete`}><span style={{ width: `${enrollment.progress}%` }} /></div><small className="muted">{enrollment.progress}% complete · Continue learning</small></> : <span className="course-open-link">View course <span aria-hidden="true">→</span></span>}
    </Link>;
  })}{!courses.length && <p className="muted">No courses are available yet.</p>}</div>;
}
