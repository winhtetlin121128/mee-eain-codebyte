import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { items } from "@/db/schema";
import { AdminProducts } from "@/components/admin-products";
import { requireRole } from "@/lib/guards";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireRole("admin");
  const products = await getDb().select({ id: items.id, name: items.name, emoji: items.emoji, description: items.description, priceXp: items.priceXp, imageUrl: items.imageUrl, purchaseMode: items.purchaseMode, isActive: items.isActive }).from(items).orderBy(asc(items.name));
  return <AdminProducts products={products} />;
}
