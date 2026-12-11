import Link from "next/link";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { courses, enrollments, jobs, learningActivity, posts, scholarships } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { Explore } from "@/components/explore";
import { CourseIcon } from "@/components/course-icon";
import { CourseSourceBadge } from "@/components/course-source-badge";
import { getRankings, localDateInTimeZone, mondayStartMyanmar } from "@/lib/records";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireRole("user");
  const db = getDb();
  const weekStart = mondayStartMyanmar();
  const activityStart = new Date(weekStart.getTime() - 77 * 24 * 60 * 60 * 1000);
  const [learning, catalog, opportunities, activity, rankings, activeCourseCount, openJobs, openScholarships] = await Promise.all([
    db.select({ id: courses.id, title: courses.title, description: courses.description, level: courses.level, imageUrl: courses.imageUrl, videoUrl: courses.videoUrl, courseLogoUrl: courses.courseLogoUrl, techSlug: courses.techSlug, platformLogoUrl: courses.platformLogoUrl, platformDomain: courses.platformDomain, progress: enrollments.progress, lastWatchedAt: enrollments.lastWatchedAt })
      .from(enrollments).innerJoin(courses, eq(enrollments.courseId, courses.id))
      .where(and(eq(enrollments.userId, user.id), eq(courses.isPublished, true), eq(courses.isApproved, true)))
      .orderBy(desc(enrollments.lastWatchedAt)).limit(4),
    db.select({ id: courses.id, title: courses.title, description: courses.description, level: courses.level, imageUrl: courses.imageUrl, videoUrl: courses.videoUrl, courseLogoUrl: courses.courseLogoUrl, techSlug: courses.techSlug, platformLogoUrl: courses.platformLogoUrl, platformDomain: courses.platformDomain })
      .from(courses).where(and(eq(courses.isPublished, true), eq(courses.isApproved, true)))
      .orderBy(desc(courses.createdAt)).limit(12),
    db.select().from(posts).where(eq(posts.isPublished, true)).orderBy(desc(posts.startsAt)).limit(12),
    db.select({ createdAt: learningActivity.createdAt, studySeconds: learningActivity.studySeconds }).from(learningActivity).where(and(eq(learningActivity.userId, user.id), gte(learningActivity.createdAt, activityStart))),
    getRankings(),
    db.select({ count: sql<number>`count(*)::int` }).from(enrollments).innerJoin(courses, eq(enrollments.courseId, courses.id)).where(and(eq(enrollments.userId, user.id), eq(courses.isPublished, true), eq(courses.isApproved, true))),
    db.select().from(jobs).where(eq(jobs.isOpen, true)).orderBy(desc(jobs.updatedAt)).limit(12),
    db.select().from(scholarships).where(eq(scholarships.isOpen, true)).orderBy(desc(scholarships.featured), desc(scholarships.updatedAt)).limit(8),
  ]);
  const explorePosts = [
    ...opportunities.map((post) => ({ ...post, startsAt: post.startsAt })),
    ...openJobs.filter((job) => job.applyUrl.startsWith("https://")).map((job) => ({ id: `job-${job.id}`, category: "internship" as const, title: job.title, summary: `${job.company} · ${job.type} · ${job.status}`, body: job.description, location: job.location, startsAt: null, link: job.applyUrl })),
    ...openScholarships.map((scholarship) => ({ id: `scholarship-${scholarship.id}`, category: "scholarship" as const, title: scholarship.title, summary: `${scholarship.organization} · ${scholarship.fundingType} · ${scholarship.deadline}`, body: `${scholarship.description}\n\nIT relevance: ${scholarship.itRelevance}`, location: scholarship.location, startsAt: null, link: scholarship.applyUrl })),
  ];
  const coursesToShow = [...learning];
  for (const course of catalog) {
    if (coursesToShow.length >= 2) break;
    if (!coursesToShow.some((item) => item.id === course.id)) coursesToShow.push({ ...course, progress: 0, lastWatchedAt: null });
  }
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "ME";
  const weeklyStudySeconds = activity.filter((entry) => entry.createdAt >= weekStart).reduce((total, entry) => total + entry.studySeconds, 0);
  const weekHours = weeklyStudySeconds / 3600;
  const rankIndex = rankings.people.findIndex((person) => person.id === user.id);
  const weeklyRank = rankIndex >= 0 ? rankIndex + 1 : null;
  const contributions = new Map<string, number>();
  for (const entry of activity) {
    const day = localDateInTimeZone(user.timeZone, entry.createdAt);
    contributions.set(day, (contributions.get(day) ?? 0) + entry.studySeconds);
  }
  const activityCells = Array.from({ length: 84 }, (_, index) => {
    const date = new Date(activityStart.getTime() + index * 24 * 60 * 60 * 1000);
    const key = localDateInTimeZone(user.timeZone, date);
    return { key, seconds: contributions.get(key) ?? 0, future: date > new Date() };
  });
  const contributionDays = activityCells.filter((day) => day.seconds > 0 && !day.future).length;
  const displayHandle = user.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "learner";

  return <div className="stack dashboard-home">
    <header className="dashboard-welcome dashboard-welcome-active">
      <div className="dashboard-welcome-main">
        <p className="dashboard-active-label"><i aria-hidden="true" /> Your learning space <span>// active session</span></p>
        <h1>Welcome back, <span>{user.name.split(/\s+/)[0]}</span></h1>
        <p className="dashboard-session-copy">{learning[0] ? <>You’re {Math.max(0, Math.min(100, learning[0].progress))}% through <strong>{learning[0].title}</strong>. Pick up where you left off.</> : "Your learning journey is ready when you are. Choose a course and start building momentum."}</p>
        <div className="dashboard-session-stats">
          <div><span className="dashboard-session-stat-icon">◷</span><span><strong>{weekHours.toFixed(1)} hrs</strong><small>Logged this week</small></span></div>
          <div><span className="dashboard-session-stat-icon blue">▱</span><span><strong>{activeCourseCount[0]?.count ?? 0} active</strong><small>Learning paths</small></span></div>
          <div><span className="dashboard-session-stat-icon gold">♙</span><span><strong>{weeklyRank ? `#${weeklyRank}` : "Ready"}</strong><small>{weeklyRank ? "Weekly rank" : "Your first rank"}</small></span></div>
        </div>
        <div className="dashboard-session-actions">
          <Link className="dashboard-resume-button" href={learning[0] ? `/app/dashboard/courses/${learning[0].id}` : "/app/dashboard/courses"}>▶ <span>{learning[0] ? "Resume learning" : "Explore courses"}</span> →</Link>
          <Link className="dashboard-customize-button" href="/app/dashboard/profile">Customize profile</Link>
        </div>
      </div>
      <div className="dashboard-welcome-orbit" aria-hidden="true" />
      <aside className="dashboard-profile-card">
        <div className="dashboard-profile-top">
          <Link className="dashboard-avatar" href="/app/dashboard/profile" aria-label="Open your profile">{user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initials}{user.avatarBorderUrl && <img className="dashboard-avatar-frame" src={user.avatarBorderUrl} alt="" />}</Link>
          <div><strong>@{displayHandle}</strong><span className="dashboard-profile-badge">{user.careerResult || "LEARNER"}</span><p>{user.profileProjects.length} profile projects · Mee-Eain</p></div>
          <Link className="dashboard-edit-profile" href="/app/dashboard/profile" aria-label="Edit profile">↗</Link>
        </div>
        <div className="dashboard-stack-heading"><span>YOUR SKILL STACK</span><small>{user.profileSkills.length} skills</small></div>
        <div className="dashboard-skill-chips">{(user.profileSkills.length ? user.profileSkills.slice(0, 5) : ["Add your skills"]).map((skill) => <span key={skill}><i />{skill}</span>)}</div>
        <div className="dashboard-activity-heading"><span>12-WEEK LEARNING ACTIVITY</span><strong>{contributionDays} active days</strong></div>
        <div className="dashboard-activity-grid" role="img" aria-label={`Learning activity over twelve weeks: ${contributionDays} active days`}>
          {activityCells.map((day) => <i key={day.key} className={`activity-${day.seconds === 0 ? 0 : day.seconds < 600 ? 1 : day.seconds < 1800 ? 2 : day.seconds < 3600 ? 3 : 4}${day.future ? " is-future" : ""}`} title={`${day.key}: ${Math.round(day.seconds / 60)} minutes studied`} />)}
        </div>
      </aside>
    </header>

    <section className="dashboard-learning panel">
      <header className="dashboard-section-heading"><div><p className="eyebrow">Your learning</p><h2>What you’re learning</h2><p>See your active courses and how far you’ve progressed.</p></div><Link className="button" href="/app/dashboard/courses">All courses <span aria-hidden="true">→</span></Link></header>
      <div className="dashboard-course-grid">{coursesToShow.map((course, index) => {
        const isLearning = learning.some((item) => item.id === course.id);
        const progress = Math.max(0, Math.min(100, course.progress));
        return <Link className={`dashboard-course-card${isLearning ? " is-current" : ""}`} href={`/app/dashboard/courses/${course.id}`} key={course.id}>
          <CourseIcon title={course.title} description={course.description} imageUrl={course.imageUrl} sourceUrl={course.videoUrl} courseLogoUrl={course.courseLogoUrl} techSlug={course.techSlug} platformLogoUrl={course.platformLogoUrl} platformDomain={course.platformDomain} className="dashboard-course-icon" />
          <span className="dashboard-course-copy"><small>{isLearning ? "Currently learning" : index === 0 ? "Recommended course" : "Explore this course"}</small><strong>{course.title}</strong><span className="dashboard-course-description">{course.description}</span><span className="dashboard-course-footer">{isLearning ? `${progress}% complete · Continue learning` : `${course.level} · Start learning`} <CourseSourceBadge title={course.title} url={course.videoUrl} platformLogoUrl={course.platformLogoUrl} platformDomain={course.platformDomain} compact /></span>{isLearning && <span className="dashboard-course-progress" role="progressbar" aria-label={`${course.title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{ width: `${progress}%` }} /></span>}</span>
          <span className="dashboard-course-arrow" aria-hidden="true">→</span>
        </Link>;
      })}{!coursesToShow.length && <div className="dashboard-course-empty">No courses are available yet. Check back soon for a new learning path.</div>}</div>
    </section>

    <Explore posts={explorePosts} variant="landing" />
  </div>;
}
