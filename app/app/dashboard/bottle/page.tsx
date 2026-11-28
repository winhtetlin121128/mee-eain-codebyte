import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bottles, items, userItems } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { BottleBoard } from "@/components/bottle-board";
export const dynamic = "force-dynamic";
export default async function BottlePage() { const user = await requireRole("user"); const db = getDb(); const item = (await db.select().from(items).where(eq(items.name, "Empty Bottle")).limit(1))[0]; const stock = item ? (await db.select().from(userItems).where(and(eq(userItems.userId, user.id), eq(userItems.itemId, item.id))).limit(1))[0]?.quantity ?? 0 : 0; const received = await db.select().from(bottles).where(and(eq(bottles.recipientId, user.id), eq(bottles.status, "delivered"))).orderBy(desc(bottles.deliveredAt)); return <><p className="eyebrow">Small words, wide ocean</p><h1 className="page-title">Message in a Bottle</h1><BottleBoard inventory={stock} bottles={received.map((bottle) => ({ id: bottle.id, body: bottle.body }))} /></>; }
