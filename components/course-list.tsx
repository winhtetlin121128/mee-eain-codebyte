import Link from "next/link";
import { getYouTubeVideoId } from "@/lib/course-resource";

type Course = { id: string; title: string; description: string; level: string; lessonsCount: number; imageUrl: string | null; videoUrl: string | null };
type Enrollment = { courseId: string; progress: number };

function courseMark(title: string, description: string) {
  const value = `${title} ${description}`.toLowerCase();
  if (/cyber|security|hacking|pentest|forensic|mitre|tryhackme|hack the box/.test(value)) return "🛡️";
  if (value.includes("pandas")) return "🐼";
  if (/python|numpy/.test(value)) return "🐍";
  if (/sql|postgres|mysql|database/.test(value)) return "🗄️";
  if (/git|github/.test(value)) return "🌿";
  if (/machine learning|generative ai|genai|fast\.ai|andrew ng|cs229/.test(value)) return "🤖";
  if (/playwright|istqb|software testing|qa analyst|selenium/.test(value)) return "🧪";
  if (/power bi|data science|matplotlib|tableau|data analysis/.test(value)) return "📊";
  if (/ui.?ux|figma|html|css|react/.test(value)) return "🎨";
  if (/javascript|node\.js/.test(value)) return "🟨";
  if (/linux|command line/.test(value)) return "🐧";
  if (/aws|azure|cloud|docker|kubernetes|terraform|network|ccna/.test(value)) return "☁️";
  if (/c\+\+/.test(value)) return "⚙️";
  if (/arduino|esp32|mqtt|robotics|\bros\b/.test(value)) return "🦾";
  if (/qgis|gis|geopandas|earth|nasa|climate|environment|raster|esg/.test(value)) return "🌍";
  if (/pmp|scrum|agile|startup|business|project management|itil/.test(value)) return "🧭";
  if (/algorithm|data structures/.test(value)) return "🧩";
  return "💻";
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
    </header>

    <div className="course-catalog-grid">
      {courses.map((course) => {
        const enrollment = enrollmentByCourse.get(course.id);
        const progress = Math.max(0, Math.min(100, enrollment?.progress ?? 0));
        return <Link className="course-catalog-card" href={`/app/dashboard/courses/${course.id}`} key={course.id}>
          <div className="course-catalog-card-top">
            {course.imageUrl ? <img className="course-catalog-icon course-catalog-icon-image" src={course.imageUrl} alt={`${course.title} icon`} /> : <span className="course-catalog-icon" aria-hidden="true">{courseMark(course.title, course.description)}</span>}
            <div className="course-catalog-card-status">
              <span className="course-level-tag">{course.level}</span>
              {enrollment && <span className="course-learning-tag">Currently learning</span>}
            </div>
          </div>
          <h2>{course.title}</h2>
          <p className="course-catalog-description">{course.description}</p>
          <div className="course-progress-heading"><span>{getYouTubeVideoId(course.videoUrl) ? "YOUTUBE VIDEO" : course.videoUrl ? "COURSE RESOURCE" : "LEARNING PATH"} · {course.lessonsCount} {course.lessonsCount === 1 ? "LESSON" : "LESSONS"}</span><span>{enrollment ? `${progress}% COMPLETE` : "NEW PATH"}</span></div>
          <div className="course-catalog-progress" role="progressbar" aria-label={`${course.title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div>
          <span className="course-catalog-action">{enrollment ? "Continue learning" : "View course"}<span aria-hidden="true"> →</span></span>
        </Link>;
      })}
      {!courses.length && <p className="course-catalog-empty">No courses are available yet. Check back soon for a new learning path.</p>}
    </div>
  </div>;
}
