import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bottles } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { BottleBoard } from "@/components/bottle-board";
export const dynamic = "force-dynamic";
export default async function BottlePage() { const user = await requireRole("user"); const received = await getDb().select({ id: bottles.id, body: bottles.body }).from(bottles).where(and(eq(bottles.recipientId, user.id), eq(bottles.status, "delivered"))).orderBy(desc(bottles.deliveredAt)); return <div className="lantern-dashboard-page"><header className="lantern-page-heading"><p className="eyebrow">Mee-Eain · Lantern mail</p><h1 className="page-title">Send a little light</h1><p>Write a kind note and let it float to someone in the community.</p></header><BottleBoard bottles={received} /></div>; }
