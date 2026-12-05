import Link from "next/link";
import { getPersonalRecords } from "@/lib/records";

type RankingView = "weekly" | "all-time";

export async function WeeklyRanking({ userId, profileHref, showRole = true, view = "weekly" }: { userId: string; profileHref: string; showRole?: boolean; view?: RankingView }) {
  const data = await getPersonalRecords(userId);
  const weekLabel = new Intl.DateTimeFormat("en", { timeZone: "Asia/Yangon", month: "short", day: "numeric" }).format(data.weekStart);
  const leaderboard = view === "all-time"
    ? [...data.leaderboard].sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name))
    : data.leaderboard;
  return <div className="stack rankings-page">
    <header className="rankings-heading">
      <span className="rankings-trophy" aria-hidden="true">🏆</span>
      <div><h1 className="page-title">Leaderboards</h1><p>Compete with other learners and rise through the ranks.</p></div>
    </header>
    <div className="rankings-layout">
      <section className="rankings-list-section">
        <nav className="rankings-tabs" aria-label="Leaderboard period">
          <Link href="?view=weekly" aria-current={view === "weekly" ? "page" : undefined} className={view === "weekly" ? "is-active" : ""}>Weekly</Link>
          <Link href="?view=all-time" aria-current={view === "all-time" ? "page" : undefined} className={view === "all-time" ? "is-active" : ""}>All Time</Link>
        </nav>
        <div className="rankings-rows" aria-label={view === "weekly" ? `Weekly leaderboard, week of ${weekLabel}` : "All time leaderboard"}>
          {leaderboard.map((person, index) => <article className={`rankings-row${person.id === userId ? " is-self" : ""}`} key={person.id}>
            <span className="rankings-position">{index + 1}</span>
            <span className="rankings-avatar" aria-hidden="true">{person.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?"}</span>
            <span className="rankings-person"><strong>{person.name}{person.id === userId ? " · You" : ""} {index === 0 && <i aria-label="Top learner">✦</i>}</strong><small>@{person.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "learner"}</small>{showRole && <small className="rankings-role">{person.role}</small>}</span>
            <span className="rankings-xp">{view === "weekly" ? person.weeklyXp : person.xp} XP</span>
          </article>)}
          {!leaderboard.length && <p className="muted rankings-empty">No learners yet.</p>}
        </div>
      </section>
      <aside className="rankings-aside">
        <section className="rankings-xp-card"><span className="rankings-spark" aria-hidden="true">✦</span><h2>Earn XP by learning</h2><p>Get XP by completing course exercises and coding challenges in Python, HTML, JavaScript, and more.</p><Link href="/app/dashboard/courses">Explore Courses</Link></section>
        <Link className="rankings-guide" href={profileHref}><span aria-hidden="true">🏆<br />✦</span><span><strong>View achievements</strong><small>Keep building your learning streak</small></span><b aria-hidden="true">›</b></Link>
        <small className="rankings-footer">© 2026 Mee-Eain · Learning together</small>
      </aside>
    </div>
  </div>;
}
