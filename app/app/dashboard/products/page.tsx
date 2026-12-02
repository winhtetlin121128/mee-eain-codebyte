import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { items } from "@/db/schema";
import { ProductShop } from "@/components/product-shop";
import { requireRole } from "@/lib/guards";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const user = await requireRole("user");
  const products = await getDb().select({ id: items.id, name: items.name, emoji: items.emoji, description: items.description, priceXp: items.priceXp, imageUrl: items.imageUrl, purchaseMode: items.purchaseMode }).from(items).where(eq(items.isActive, true)).orderBy(asc(items.name));
  return <ProductShop products={products} xp={user.xp} />;
}
