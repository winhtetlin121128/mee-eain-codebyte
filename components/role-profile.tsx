import Link from "next/link";
import { ProfileForm } from "@/components/profile-form";
import { getPersonalRecords, records } from "@/lib/records";
import type { AppUser } from "@/lib/session";

function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "M"; }

export async function RoleProfile({ user, rankingHref }: { user: AppUser; rankingHref: string }) {
  const data = await getPersonalRecords(user.id);
  const badgesEarned = data.badges.filter((badge) => badge.earned).length;
  const joinedDate = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(user.createdAt);
  const stats = [["Total XP", `${user.xp.toLocaleString()} XP`], ["Weekly XP", `${data.weeklyXp.toLocaleString()} XP`], ["Lesson parts", data.completedLessons.toLocaleString()], ["Best streak", `${data.longestDays} days`]];
  return <div className="role-profile-page">
    <section className="role-profile-hero">
      <div className="role-profile-topline"><Link href={rankingHref} className="role-profile-back">‹ <span>Weekly rankings</span></Link><span className="role-profile-role">{user.role}</span></div>
      <div className="role-profile-identity"><div className="role-profile-avatar" aria-hidden="true">{initials(user.name)}</div><div><p className="role-profile-kicker">ACCOUNT PROFILE</p><h1>{user.name}</h1><p className="role-profile-muted">Member since {joinedDate}</p></div></div>
      <p className="role-profile-bio">{user.bio || "Building skills and sharing knowledge with the Mee-Eain community."}</p>
      <div className="role-profile-stats">{stats.map(([label, value]) => <div className="role-profile-stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <div className="role-profile-award-summary"><span className="role-profile-award-icon" aria-hidden="true">✦</span><span><strong>{badgesEarned} / {records.length}</strong><small>records earned</small></span><Link href={rankingHref}>View weekly league →</Link></div>
    </section>

    <section className="role-profile-awards"><div className="role-profile-section-heading"><div><p className="eyebrow">ACHIEVEMENTS</p><h2>Awards &amp; badges</h2></div><span>{badgesEarned} earned</span></div><div className="role-profile-badge-grid">{data.badges.map((badge, index) => { const item = records[index]; return <article className={`role-profile-badge${badge.earned ? " is-earned" : ""}${badge.unavailable ? " is-unavailable" : ""}`} key={item[0]}><span className="role-profile-medal" aria-hidden="true">{item[3]}</span><strong>{item[1]}</strong><small>{badge.detail}</small><span className="role-profile-badge-status">{badge.earned ? "UNLOCKED" : badge.unavailable ? "NOT TRACKED" : "LOCKED"}</span></article>; })}</div></section>

    <section className="role-profile-edit"><div><p className="eyebrow">ACCOUNT SETTINGS</p><h2>Edit your profile</h2></div><ProfileForm name={user.name} bio={user.bio} email={user.email} role={user.role} /></section>
  </div>;
}
