import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { achievements, userAchievements } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { SymbolIcon } from "@/components/icons";
export const dynamic = "force-dynamic";
export default async function AchievementsPage() { const user = await requireRole("user"); const db = getDb(); const all = await db.select().from(achievements); const earned = await db.select({ id: userAchievements.achievementId }).from(userAchievements).where(eq(userAchievements.userId, user.id)); const keys = new Set(earned.map((item) => item.id)); return <><p className="eyebrow">Milestones</p><h1 className="page-title">Achievements</h1><div className="grid grid-3">{all.map((item) => <article className="panel" key={item.id} style={{ opacity: keys.has(item.id) ? 1 : .45, borderColor: keys.has(item.id) ? "var(--green)" : undefined }}><SymbolIcon symbol={item.emoji} /><h2 className="card-title">{item.title} {!keys.has(item.id) && "· Locked"}</h2><p className="muted">{item.description}</p></article>)}</div></>; }
