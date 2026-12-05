import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { courses, enrollments, posts } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { Explore } from "@/components/explore";

export const dynamic = "force-dynamic";

function courseIcon(title: string, description: string) {
  const value = `${title} ${description}`.toLowerCase();
  if (/python|numpy/.test(value)) return "🐍";
  if (/javascript|node\.js/.test(value)) return "🟨";
  if (/cyber|security|hacking/.test(value)) return "🛡️";
  if (/machine learning|ai|data science/.test(value)) return "🤖";
  if (/sql|database/.test(value)) return "🗄️";
  if (/design|figma|ui.?ux/.test(value)) return "🎨";
  if (/cloud|aws|azure/.test(value)) return "☁️";
  return "💻";
}

export default async function DashboardPage() {
  const user = await requireRole("user");
  const db = getDb();
  const [learning, catalog, opportunities] = await Promise.all([
    db.select({ id: courses.id, title: courses.title, description: courses.description, level: courses.level, imageUrl: courses.imageUrl, progress: enrollments.progress, lastWatchedAt: enrollments.lastWatchedAt })
      .from(enrollments).innerJoin(courses, eq(enrollments.courseId, courses.id))
      .where(and(eq(enrollments.userId, user.id), eq(courses.isPublished, true), eq(courses.isApproved, true)))
      .orderBy(desc(enrollments.lastWatchedAt)).limit(4),
    db.select({ id: courses.id, title: courses.title, description: courses.description, level: courses.level, imageUrl: courses.imageUrl })
      .from(courses).where(and(eq(courses.isPublished, true), eq(courses.isApproved, true)))
      .orderBy(desc(courses.createdAt)).limit(12),
    db.select().from(posts).where(eq(posts.isPublished, true)).orderBy(desc(posts.startsAt)).limit(12),
  ]);
  const coursesToShow = [...learning];
  for (const course of catalog) {
    if (coursesToShow.length >= 2) break;
    if (!coursesToShow.some((item) => item.id === course.id)) coursesToShow.push({ ...course, progress: 0, lastWatchedAt: null });
  }
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "ME";

  return <div className="stack dashboard-home">
    <header className="dashboard-welcome">
      <div><p className="eyebrow">Your learning space</p><h1>Welcome back, <span>{user.name}</span></h1><p>Your learning journey is taking shape. Keep going at your own pace.</p></div>
      <div className="dashboard-welcome-orbit" aria-hidden="true" />
      <Link className="dashboard-avatar" href="/app/dashboard/profile" aria-label="Open your profile">{user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initials}</Link>
    </header>

    <section className="dashboard-learning panel">
      <header className="dashboard-section-heading"><div><p className="eyebrow">Your learning</p><h2>What you’re learning</h2><p>See your active courses and how far you’ve progressed.</p></div><Link className="button" href="/app/dashboard/courses">All courses <span aria-hidden="true">→</span></Link></header>
      <div className="dashboard-course-grid">{coursesToShow.map((course, index) => {
        const isLearning = learning.some((item) => item.id === course.id);
        const progress = Math.max(0, Math.min(100, course.progress));
        return <Link className={`dashboard-course-card${isLearning ? " is-current" : ""}`} href={`/app/dashboard/courses/${course.id}`} key={course.id}>
          <span className="dashboard-course-icon">{course.imageUrl ? <img src={course.imageUrl} alt="" /> : courseIcon(course.title, course.description)}</span>
          <span className="dashboard-course-copy"><small>{isLearning ? "Currently learning" : index === 0 ? "Recommended course" : "Explore this course"}</small><strong>{course.title}</strong><span className="dashboard-course-description">{course.description}</span><span>{isLearning ? `${progress}% complete · Continue learning` : `${course.level} · Start learning`}</span>{isLearning && <span className="dashboard-course-progress" role="progressbar" aria-label={`${course.title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{ width: `${progress}%` }} /></span>}</span>
          <span className="dashboard-course-arrow" aria-hidden="true">→</span>
        </Link>;
      })}{!coursesToShow.length && <div className="dashboard-course-empty">No courses are available yet. Check back soon for a new learning path.</div>}</div>
    </section>

    <Explore posts={opportunities} variant="landing" />
  </div>;
}
