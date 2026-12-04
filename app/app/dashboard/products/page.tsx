import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { items, userItems } from "@/db/schema";
import { ProductShop } from "@/components/product-shop";
import { requireRole } from "@/lib/guards";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const user = await requireRole("user");
  const db = getDb();
  const [products, owned] = await Promise.all([
    db.select({ id: items.id, name: items.name, emoji: items.emoji, description: items.description, priceXp: items.priceXp, imageUrl: items.imageUrl, purchaseMode: items.purchaseMode }).from(items).where(and(eq(items.isActive, true), eq(items.isProfileBorder, true))).orderBy(asc(items.name)),
    db.select({ itemId: userItems.itemId, quantity: userItems.quantity }).from(userItems).innerJoin(items, eq(items.id, userItems.itemId)).where(and(eq(userItems.userId, user.id), eq(items.isProfileBorder, true), eq(items.isActive, true))),
  ]);
  const ownedById = new Map(owned.map(({ itemId, quantity }) => [itemId, quantity]));
  return <ProductShop products={products} ownedById={Object.fromEntries(ownedById)} xp={user.xp} equippedBorderUrl={user.avatarBorderUrl} />;
}
