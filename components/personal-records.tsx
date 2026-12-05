import Link from "next/link";
import { getPersonalRecords, records } from "@/lib/records";

export async function PersonalRecords({ userId, rankingHref }: { userId: string; rankingHref: string }) {
  const data = await getPersonalRecords(userId);
  return <section className="stack achievement-records">
    <div className="achievement-toolbar"><span>Achievement collection</span><Link className="button" href={rankingHref}>Weekly ranking <span aria-hidden="true">→</span></Link></div>
    <div className="achievement-grid">{data.badges.map((badge, index) => { const spec = records[index]; const art: Record<string, string> = {
      "longest-streak": "/achievements/first-spark.png",
      "highest-league": "/achievements/highest-league.png",
      "perfect-lesson": "/achievements/perfect-lessons.png",
      "daily-xp": "/achievements/daily-xp.png",
      "sleepwalker": "/achievements/sleepwalker.png",
      "early-riser": "/achievements/early-riser.png",
      "streak-keeper": "/achievements/streak-keeper.png",
      "match-maker": "/achievements/match-maker.png",
      "helpful-peer": "/achievements/helpful-peer.png",
      "storyteller": "/achievements/storyteller.png",
    };
    return <article className={`panel record-badge${badge.earned ? " is-earned" : ""}${badge.unavailable ? " is-unavailable" : ""}`} key={spec[0]}>
      {art[spec[0]] ? <img className="record-art" src={art[spec[0]]} alt="" /> : <span className="record-emoji" aria-hidden="true">{spec[3]}</span>}
      <h3 className="card-title">{spec[1]}</h3>
      <span className="record-state">{badge.earned ? "Earned" : badge.unavailable ? "Not tracked" : "In progress"}</span>
      <p className="muted">{spec[2]}</p>
      <small className="record-detail">{badge.detail}</small>
    </article>;
    })}</div>
  </section>;
}
