import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { items, userItems } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { SymbolIcon } from "@/components/icons";
export const dynamic = "force-dynamic";
export default async function InventoryPage() { const user = await requireRole("user"); const rows = await getDb().select({ item: items, quantity: userItems.quantity }).from(userItems).innerJoin(items, eq(items.id, userItems.itemId)).where(eq(userItems.userId, user.id)); return <><p className="eyebrow">Your collection</p><h1 className="page-title">Inventory</h1><div className="grid grid-3">{rows.map(({ item, quantity }) => <article className="panel stack" key={item.id}><div className="product-icon">{item.imageUrl ? <img src={item.imageUrl} alt="" /> : <SymbolIcon symbol={item.emoji} />}</div><h2 className="card-title">{item.name} × {quantity}</h2><p className="muted">{item.description}</p></article>)}</div>{!rows.length && <div className="empty">Your inventory is waiting for its first item.</div>}</>; }
