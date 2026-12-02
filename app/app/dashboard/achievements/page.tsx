import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { achievements, userAchievements } from "@/db/schema";
import { SymbolIcon } from "@/components/icons";
import { requireRole } from "@/lib/guards";
import { PersonalRecords } from "@/components/personal-records";
export const dynamic = "force-dynamic";
export default async function AchievementsPage() { const user = await requireRole("user"); const db = getDb(); const [all, earned] = await Promise.all([db.select().from(achievements), db.select({ id: userAchievements.achievementId }).from(userAchievements).where(eq(userAchievements.userId, user.id))]); const keys = new Set(earned.map((item) => item.id)); return <div className="stack"><div><p className="eyebrow">Milestones</p><h1 className="page-title">Achievements</h1></div><PersonalRecords userId={user.id} rankingHref="/app/dashboard/ranking" />{all.length > 0 && <section className="stack"><h2 className="card-title">Original achievements</h2><div className="grid grid-3">{all.map((item) => <article className="panel" key={item.id} style={{ opacity: keys.has(item.id) ? 1 : .45, borderColor: keys.has(item.id) ? "var(--green)" : undefined }}><SymbolIcon symbol={item.emoji} /><h3 className="card-title">{item.title} {!keys.has(item.id) && "· Locked"}</h3><p className="muted">{item.description}</p></article>)}</div></section>}</div>; }
