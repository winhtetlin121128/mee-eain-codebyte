import { and, desc, eq, gte, sql } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db";
import { courses, enrollments, learningActivity, posts } from "@/db/schema";
import { ShareProfileButton } from "@/components/share-profile-button";
import { ProfileEditModal } from "@/components/profile-edit-modal";
import { ProfileProjectManager } from "@/components/profile-project-manager";
import { ProfileSkillManager } from "@/components/profile-skill-manager";
import { QuizResumeProfileCard } from "@/components/quiz-resume-profile-card";
import { CareerRoadmapView } from "@/components/career-roadmap-view";
import { getPersonalRecords, localDateInTimeZone, records } from "@/lib/records";
import type { AppUser } from "@/lib/session";
import { learningBooks } from "@/data/books";
import { withLocalCareerCourses } from "@/lib/career-roadmap-catalog";

function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "M"; }
function toIsoDate(date: Date) { return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`; }
async function withFallback<T>(query: PromiseLike<T>, fallback: T): Promise<T> {
  try { return await query; } catch (error) { console.error("Profile supplementary data query failed", error); return fallback; }
}

export async function RoleProfile({ user, rankingHref }: { user: AppUser; rankingHref: string }) {
  const db = getDb();
  const activityStart = new Date(Date.now() - 370 * 86400000);
  const [data, courseCount, activity, projects, recentPosts] = await Promise.all([
    getPersonalRecords(user.id, user.timeZone),
    user.role === "user"
      ? db.select({ value: sql<number>`count(*)::int` }).from(enrollments).where(eq(enrollments.userId, user.id))
      : user.role === "volunteer"
        ? db.select({ value: sql<number>`count(*)::int` }).from(courses).where(eq(courses.submittedById, user.id))
        : db.select({ value: sql<number>`count(*)::int` }).from(courses),
    withFallback(db.select({ createdAt: learningActivity.createdAt, xp: learningActivity.xpEarned }).from(learningActivity).where(and(eq(learningActivity.userId, user.id), gte(learningActivity.createdAt, activityStart))), [] as { createdAt: Date; xp: number }[]),
    user.role === "user"
      ? withFallback(db.select({ id: courses.id, title: courses.title, level: courses.level, progress: enrollments.progress }).from(enrollments).innerJoin(courses, eq(enrollments.courseId, courses.id)).where(eq(enrollments.userId, user.id)).orderBy(desc(enrollments.lastWatchedAt)).limit(4), [] as { id: string; title: string; level: string; progress: number }[])
      : withFallback(db.select({ id: courses.id, title: courses.title, level: courses.level, progress: sql<number>`0` }).from(courses).where(eq(courses.submittedById, user.id)).orderBy(desc(courses.createdAt)).limit(4), [] as { id: string; title: string; level: string; progress: number }[]),
    withFallback(db.select({ id: posts.id, title: posts.title, summary: posts.summary, createdAt: posts.createdAt }).from(posts).where(and(eq(posts.authorId, user.id), eq(posts.isPublished, true))).orderBy(desc(posts.createdAt)).limit(3), [] as { id: string; title: string; summary: string; createdAt: Date }[]),
  ]);
  const [roadmapCourses, roadmapEnrollments] = user.role === "user" ? await Promise.all([
    db.select({ id: courses.id, title: courses.title, description: courses.description, videoUrl: courses.videoUrl, imageUrl: courses.imageUrl, courseLogoUrl: courses.courseLogoUrl, techSlug: courses.techSlug, platformLogoUrl: courses.platformLogoUrl, platformDomain: courses.platformDomain }).from(courses).where(and(eq(courses.isPublished, true), eq(courses.isApproved, true))),
    db.select({ courseId: enrollments.courseId, progress: enrollments.progress }).from(enrollments).where(eq(enrollments.userId, user.id)),
  ]) : [[], []];
  const badgesEarned = data.badges.filter((badge) => badge.earned).length;
  const dateFormatter = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
  const today = localDateInTimeZone(user.timeZone);
  const todayDate = new Date(`${today}T00:00:00Z`);
  const weekday = (todayDate.getUTCDay() + 6) % 7;
  const gridStart = new Date(todayDate);
  gridStart.setUTCDate(gridStart.getUTCDate() - weekday - 52 * 7);
  const activityByDate = new Map<string, number>();
  const activityDateFormatter = new Intl.DateTimeFormat("en", { timeZone: user.timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  for (const item of activity) {
    const parts = Object.fromEntries(activityDateFormatter.formatToParts(item.createdAt).map(({ type, value }) => [type, value]));
    const day = `${parts.year}-${parts.month}-${parts.day}`;
    activityByDate.set(day, (activityByDate.get(day) ?? 0) + Number(item.xp ?? 0));
  }
  const heatmap = Array.from({ length: 53 * 7 }, (_, index) => {
    const date = new Date(gridStart);
    date.setUTCDate(gridStart.getUTCDate() + index);
    const key = toIsoDate(date);
    const xp = activityByDate.get(key) ?? 0;
    return { key, xp, date, future: key > today };
  });
  const yearStart = `${today.slice(0, 4)}-01-01`;
  const activeDaysThisYear = [...activityByDate].filter(([day, xp]) => day >= yearStart && day <= today && xp > 0).length;
  const joinedDate = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(user.createdAt);
  const roleTitle = user.careerResult || "Not set";
  const profileRoot = user.role === "user" ? "/app/dashboard" : user.role === "volunteer" ? "/volunteer" : "/admin";
  const earnedBadges = data.badges.flatMap((badge, index) => badge.earned ? [{ badge, record: records[index] }] : []).slice(0, 3);

  return <div className="role-profile-page profile-reference-page">
    <section className="profile-cover profile-reference-cover" style={user.backgroundUrl ? { backgroundImage: `linear-gradient(90deg, #07111cbb, #07111c55), url(${JSON.stringify(user.backgroundUrl)})`, backgroundPosition: "center", backgroundSize: "cover" } : undefined}>
      <span className="profile-cover-kicker">MEE-EAIN BUILDER SPACE</span>
      <div className="profile-cover-tools"><ProfileEditModal name={user.name} bio={user.bio} email={user.email} role={user.role} avatarUrl={user.avatarUrl} backgroundUrl={user.backgroundUrl} triggerLabel="Edit profile" /><ShareProfileButton name={user.name} xp={user.xp} /></div>
      <div className={`profile-cover-avatar${user.avatarBorderUrl ? " has-profile-border" : ""}`} role="img" aria-label={`${user.name} profile avatar${user.avatarBorderUrl ? ", wearing a profile border" : ""}`}>
        {user.avatarUrl ? <img className="profile-cover-avatar-photo" src={user.avatarUrl} alt="" /> : <span>{initials(user.name)}</span>}
        {user.avatarBorderUrl && <img className="profile-cover-avatar-frame" src={user.avatarBorderUrl} alt="" />}
      </div>
    </section>

    <div className="profile-reference-layout">
      <main className="profile-reference-main">
        <section className="profile-identity-card">
          <div className="profile-identity-actions"><span className="profile-role-tag">{user.role}</span><span className="profile-online-dot" /> <span className="profile-career-label">{user.careerResult || "LEARNER"}</span></div>
          <h1>{user.name}</h1>
          <p className="profile-handle">@{user.email.split("@")[0]}</p>
          <p className="profile-bio">{user.bio || "Learning, sharing, and growing with the Mee-Eain community."}</p>
          <div className="profile-social-stats"><span><strong>{Number(courseCount[0]?.value ?? 0)}</strong> learning</span><span><strong>{recentPosts.length}</strong> posts</span><span><strong>✦ {user.xp.toLocaleString()}</strong> XP</span><span className="profile-joined">Joined {joinedDate}</span></div>
        </section>
        {user.role === "user" && <section id="career-roadmap" className="profile-content-section profile-roadmap-section"><div className="profile-section-heading"><div><span className="profile-section-kicker">YOUR NEXT LEVEL</span><h2>My Job-Ready Career Roadmap</h2><p>Track each skill quest, revisit your learning resources, and keep moving toward your next role.</p></div></div><CareerRoadmapView careerName={user.careerResult} courses={withLocalCareerCourses(roadmapCourses)} books={learningBooks} completedCourseIds={roadmapEnrollments.filter((item) => item.progress >= 100).map((item) => item.courseId)} /></section>}
        <nav className="profile-section-tabs" aria-label="Profile sections"><a className="active" href="#overview">Overview</a><a href="#career-roadmap">Career roadmap</a><a href="#projects">Projects</a><a href="#posts">Posts</a></nav>
        <section id="overview" className="profile-activity-card">
          <div className="profile-section-heading"><div><span className="profile-section-kicker">YOUR LEARNING HISTORY</span><h2>Learning activity</h2><p><strong>{data.currentDays} days streak</strong><span> · {activeDaysThisYear} active days this year</span></p></div><Link className="profile-log-link" href="/app/dashboard/courses">Continue learning <span aria-hidden="true">✦</span></Link></div>
          <div className="profile-heatmap-wrap"><div className="profile-month-labels" aria-hidden="true">{Array.from({ length: 53 }, (_, week) => { const day = heatmap[week * 7]; return <span key={week}>{day && day.date.getUTCDate() <= 7 ? new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(day.date) : ""}</span>; })}</div><div className="profile-heatmap-content"><div className="profile-weekday-labels" aria-hidden="true"><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span><span></span></div><div className="profile-heatmap-grid" role="img" aria-label={`Learning activity over the past year: ${activity.filter((entry) => Number(entry.xp) > 0).length} active days`}>{heatmap.map(({ key, xp, date, future }) => <span key={key} className={`profile-heatmap-day level-${xp === 0 ? 0 : xp < 10 ? 1 : xp < 30 ? 2 : xp < 70 ? 3 : 4}${future ? " is-future" : ""}`} title={`${dateFormatter.format(date)}${xp ? ` · ${xp} XP` : " · No activity"}`} />)}</div></div><div className="profile-heatmap-legend"><span>Less</span><i className="level-0"/><i className="level-1"/><i className="level-2"/><i className="level-3"/><i className="level-4"/><span>More</span></div></div>
        </section>
        <section id="projects" className="profile-content-section"><div className="profile-section-heading"><div><span className="profile-section-kicker">SHOW WHAT YOU’RE BUILDING</span><h2>Projects</h2></div></div><ProfileProjectManager initialProjects={user.profileProjects ?? []} />{projects.length > 0 && <details className="profile-learning-courses"><summary>Courses you’re learning ({projects.length})</summary><div className="profile-project-grid">{projects.map((project) => <Link className="profile-project-card" href={user.role === "user" ? `/app/dashboard/courses/${project.id}` : `${profileRoot}/courses`} key={project.id}><span className="profile-project-icon" aria-hidden="true">⌘</span><span><strong>{project.title}</strong><small>{project.level} · {project.progress}% complete</small></span><span className="profile-project-progress"><i style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }} /></span></Link>)}</div></details>}</section>
        <section id="posts" className="profile-content-section"><div className="profile-section-heading"><div><span className="profile-section-kicker">FROM THE COMMUNITY</span><h2>Posts</h2></div><Link className="profile-outline-link" href="/app/dashboard/community">Visit community →</Link></div>{recentPosts.length ? <div className="profile-post-list">{recentPosts.map((post) => <article className="profile-post-card" key={post.id}><span>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(post.createdAt)}</span><h3>{post.title}</h3><p>{post.summary}</p></article>)}</div> : <p className="profile-empty-note">Community posts you publish will show here.</p>}</section>
      </main>

      <aside className="profile-reference-sidebar">
        {user.role === "user" && <QuizResumeProfileCard />}
        <section className="profile-sidebar-card profile-stats-card"><div className="profile-sidebar-user"><strong>{initials(user.name)}</strong><span>{user.name}</span><small>{roleTitle} · {user.role.toUpperCase()}</small></div><div className="profile-sidebar-stat"><span>✦ &nbsp;Total XP</span><strong>{user.xp.toLocaleString()} XP</strong></div><div className="profile-sidebar-stat"><span>⌖ &nbsp;Career role</span><strong>{roleTitle}</strong></div><div className="profile-sidebar-stat"><span>🔥 &nbsp;Day streak</span><strong>{data.currentDays} days</strong></div><div className="profile-earned-badges"><div><span>🏅 &nbsp;Earned badges</span><strong>{badgesEarned}</strong></div>{earnedBadges.length ? <div className="profile-earned-medals">{earnedBadges.map(({ record }) => <span key={record[0]} title={record[1]}>{record[3]}</span>)}</div> : <p>Keep learning to earn your first badge.</p>}</div><Link className="profile-achievements-button" href={user.role === "user" ? "/app/dashboard/achievements" : rankingHref}>View achievements →</Link></section>
        <section className="profile-sidebar-card profile-skills-card"><span className="profile-section-kicker">SKILLS</span><h2>Your toolkit</h2><p>Choose skills you’re practicing and show them on your profile.</p><ProfileSkillManager initialSkills={user.profileSkills ?? []} /><ProfileEditModal name={user.name} bio={user.bio} email={user.email} role={user.role} avatarUrl={user.avatarUrl} backgroundUrl={user.backgroundUrl} triggerLabel="Edit profile →" />{user.role === "user" && <Link className="profile-border-link" href="/app/dashboard/products">Customize profile look →</Link>}</section>
      </aside>
    </div>
  </div>;
}
