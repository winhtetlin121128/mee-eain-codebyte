import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db";
import { courses, enrollments } from "@/db/schema";
import { ShareProfileButton } from "@/components/share-profile-button";
import { ProfileEditModal } from "@/components/profile-edit-modal";
import { getPersonalRecords, records } from "@/lib/records";
import type { AppUser } from "@/lib/session";

function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "M"; }

export async function RoleProfile({ user, rankingHref }: { user: AppUser; rankingHref: string }) {
  const [data, courseCount] = await Promise.all([
    getPersonalRecords(user.id, user.timeZone),
    user.role === "user"
      ? getDb().select({ value: sql<number>`count(*)::int` }).from(enrollments).where(eq(enrollments.userId, user.id))
      : user.role === "volunteer"
        ? getDb().select({ value: sql<number>`count(*)::int` }).from(courses).where(eq(courses.submittedById, user.id))
        : getDb().select({ value: sql<number>`count(*)::int` }).from(courses),
  ]);
  const badgesEarned = data.badges.filter((badge) => badge.earned).length;
  const joinedDate = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(user.createdAt);
  const courseLabel = user.role === "user" ? "Courses" : user.role === "volunteer" ? "Courses shared" : "Courses";
  const stats = [[courseLabel, Number(courseCount[0]?.value ?? 0).toLocaleString()], ["Weekly XP", data.weeklyXp.toLocaleString()], ["Total XP", user.xp.toLocaleString()], ["Parts completed", data.completedLessons.toLocaleString()]];
  return <div className="role-profile-page">
    <section className="profile-cover" style={user.backgroundUrl ? { backgroundImage: `linear-gradient(130deg, #8cddf975, #74caef88), url(${JSON.stringify(user.backgroundUrl)})`, backgroundPosition: "center", backgroundSize: "cover" } : undefined}>
      <div className="profile-cover-tools"><ShareProfileButton name={user.name} xp={user.xp} /><ProfileEditModal name={user.name} bio={user.bio} email={user.email} role={user.role} avatarUrl={user.avatarUrl} backgroundUrl={user.backgroundUrl} /></div>
      <div className="profile-cover-copy"><span className="profile-role-tag">{user.role}</span><h1>{user.name}</h1><p>{user.bio || "Learning, sharing, and growing with the Mee-Eain community."}</p></div>
      <div className={`profile-cover-avatar${user.avatarBorderUrl ? " has-profile-border" : ""}`} role="img" aria-label={`${user.name} profile avatar${user.avatarBorderUrl ? ", wearing a profile border" : ""}`}>
        {user.avatarUrl ? <img className="profile-cover-avatar-photo" src={user.avatarUrl} alt="" /> : <span>{initials(user.name)}</span>}
        {user.avatarBorderUrl && <img className="profile-cover-avatar-frame" src={user.avatarBorderUrl} alt="" />}
      </div>
    </section>
    <section className="profile-account-info"><div className="profile-account-heading"><strong>@{user.email.split("@")[0]}</strong><span>· Joined {joinedDate}</span></div><div className="profile-account-stats">{stats.map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div></section>
    <section className="profile-overview"><div className="profile-overview-header"><h2>Overview</h2>{user.role === "user" && <Link className="profile-border-manage-link" href="/app/dashboard/products">Manage profile border →</Link>}</div><div className="profile-overview-grid"><div><span className="profile-overview-icon streak">🔥</span><strong>{data.longestDays} days</strong><span>Longest streak</span></div><div><span className="profile-overview-icon xp">⚡</span><strong>{user.xp.toLocaleString()} XP</strong><span>Experience</span></div><div><span className="profile-overview-icon lessons">📚</span><strong>{data.completedLessons}</strong><span>Parts completed</span></div><div><span className="profile-overview-icon league">🏆</span><strong>{data.weeklyRank ? `#${data.weeklyRank}` : "—"}</strong><span>Weekly rank</span></div></div></section>
    <section className="profile-awards"><div className="profile-awards-heading"><h2>Awards &amp; achievements</h2><span>{badgesEarned} earned</span></div><div className="profile-awards-grid">{data.badges.map((badge, index) => { const item = records[index]; return <article className={`profile-award${badge.earned ? " is-earned" : ""}${badge.unavailable ? " is-unavailable" : ""}`} key={item[0]}><span className="profile-award-medal" aria-hidden="true">{item[3]}</span><strong>{item[1]}</strong><small>{badge.detail}</small><span className="profile-award-state">{badge.earned ? "EARNED" : badge.unavailable ? "NOT TRACKED" : "LOCKED"}</span></article>; })}</div><Link className="profile-ranking-link" href={rankingHref}>Open weekly rankings →</Link></section>
  </div>;
}
