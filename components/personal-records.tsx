import Link from "next/link";
import { getPersonalRecords, records } from "@/lib/records";

const badgeArt: Record<string, string> = {
  "longest-streak": "/achievements/first-spark.png",
  "highest-league": "/achievements/highest-league.png",
  "perfect-lesson": "/achievements/perfect-lessons.png",
  "daily-xp": "/achievements/daily-xp.png",
  sleepwalker: "/achievements/sleepwalker.png",
  "early-riser": "/achievements/early-riser.png",
  "streak-keeper": "/achievements/streak-keeper.png",
  "match-maker": "/achievements/match-maker.png",
  "helpful-peer": "/achievements/helpful-peer.png",
  storyteller: "/achievements/storyteller.png",
};

export async function PersonalRecords({ userId, rankingHref = "/app/dashboard/ranking" }: { userId: string; rankingHref?: string }) {
  const data = await getPersonalRecords(userId);
  return <section className="achievement-layout">
    <div className="achievement-list-column">
      <div className="achievement-list-heading">
        <div><p className="eyebrow">Personal milestones</p><h2>Achievement progress</h2></div>
        <span>{data.badges.filter((badge) => badge.earned).length} / {data.badges.length} earned</span>
      </div>
      <div className="achievement-list">{data.badges.map((badge, index) => {
        const spec = records[index];
        const state = badge.earned ? "Earned" : badge.unavailable ? "Not tracked" : "In progress";
        return <article className={`achievement-row${badge.earned ? " is-earned" : ""}${badge.unavailable ? " is-unavailable" : ""}`} key={spec[0]}>
          <span className="achievement-row-number">{String(index + 1).padStart(2, "0")}</span>
          <span className="achievement-row-art">{badgeArt[spec[0]] ? <img src={badgeArt[spec[0]]} alt="" /> : <span aria-hidden="true">{spec[3]}</span>}</span>
          <div className="achievement-row-copy"><div className="achievement-row-title"><h3>{spec[1]}</h3><span className="achievement-row-state">{state}</span></div><p>{spec[2]}</p><small>{badge.detail}</small></div>
          <span className="achievement-row-mark" aria-hidden="true">{badge.earned ? "✦" : "›"}</span>
        </article>;
      })}</div>
    </div>
    <aside className="achievement-aside">
      <section className="achievement-xp-card">
        <span className="achievement-aside-spark" aria-hidden="true">✦</span>
        <h2>Earn XP by learning</h2>
        <p>Complete course lessons and coding challenges to build your XP and unlock new milestones.</p>
        <Link href="/app/dashboard/courses">Explore courses <span aria-hidden="true">→</span></Link>
      </section>
      <Link className="achievement-ranking-link" href={rankingHref}>
        <span aria-hidden="true">🏆<br />✦</span><span><strong>Weekly ranking</strong><small>See how you stack up with other learners</small></span><b aria-hidden="true">›</b>
      </Link>
      <p className="achievement-aside-footnote">Keep learning, keep collecting milestones.</p>
    </aside>
  </section>;
}
