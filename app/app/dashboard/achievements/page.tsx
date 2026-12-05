import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { achievements, userAchievements } from "@/db/schema";
import { SymbolIcon } from "@/components/icons";
import { requireRole } from "@/lib/guards";
import { PersonalRecords } from "@/components/personal-records";

export const dynamic = "force-dynamic";

export default async function AchievementsPage() {
  const user = await requireRole("user");
  const db = getDb();
  const [all, earned] = await Promise.all([
    db.select().from(achievements),
    db.select({ id: userAchievements.achievementId }).from(userAchievements).where(eq(userAchievements.userId, user.id)),
  ]);
  const keys = new Set(earned.map((item) => item.id));

  return <div className="stack achievement-page">
    <header className="achievement-heading">
      <span className="achievement-heading-icon" aria-hidden="true">🏆</span>
      <div><h1 className="page-title">Achievements</h1><p>Celebrate your progress and keep climbing.</p></div>
    </header>
    <PersonalRecords userId={user.id} />
    {all.length > 0 && <section className="stack achievement-originals">
      <div className="achievement-list-heading"><div><p className="eyebrow">Community milestones</p><h2>More to unlock</h2></div></div>
      <div className="achievement-community-list">{all.map((item) => <article className="achievement-community-row" key={item.id}>
        <SymbolIcon symbol={item.emoji} />
        <div><h3>{item.title}</h3><p>{item.description}</p></div>
        <span>{keys.has(item.id) ? "Earned ✦" : "Locked"}</span>
      </article>)}</div>
    </section>}
  </div>;
}
