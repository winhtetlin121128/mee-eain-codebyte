import Link from "next/link";
import { getPersonalRecords, records } from "@/lib/records";

export async function PersonalRecords({ userId, rankingHref }: { userId: string; rankingHref: string }) {
  const data = await getPersonalRecords(userId);
  return <section className="stack">
    <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}><div><p className="eyebrow">Your milestones</p><h2 className="card-title">Personal records & achievements</h2></div><Link className="button" href={rankingHref}>Weekly ranking →</Link></div>
    <div className="grid grid-3">{data.badges.map((badge, index) => { const spec = records[index]; return <article className={`panel record-badge${badge.earned ? " is-earned" : ""}${badge.unavailable ? " is-unavailable" : ""}`} key={spec[0]}><span className="record-emoji" aria-hidden="true">{spec[3]}</span><h3 className="card-title">{spec[1]}{badge.earned ? " · Earned" : badge.unavailable ? " · Not tracked" : " · In progress"}</h3><p className="muted">{spec[2]}</p><small className="record-detail">{badge.detail}</small></article>; })}</div>
  </section>;
}
