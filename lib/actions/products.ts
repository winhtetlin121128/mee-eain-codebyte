"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { items, userItems, users } from "@/db/schema";
import { requireRole } from "@/lib/guards";

const productInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(80),
  emoji: z.string().trim().min(1).max(12).default("🎁"),
  description: z.string().trim().min(2).max(500),
  priceXp: z.coerce.number().int().min(0).max(1_000_000),
  imageUrl: z.string().url().refine((value) => value.startsWith("https://"), "Border images must use HTTPS."),
  purchaseMode: z.enum(["purchase", "gift", "both"]).default("both"),
  isActive: z.boolean().default(true),
});

export async function saveShopProduct(input: unknown) {
  await requireRole("admin");
  const data = productInput.parse(input);
  const values = {
    name: data.name,
    emoji: data.emoji,
    description: data.description,
    priceXp: data.priceXp,
    imageUrl: data.imageUrl,
    purchaseMode: data.purchaseMode,
    isActive: data.isActive,
    isProfileBorder: true,
  };
  const db = getDb();
  if (data.id) await db.update(items).set(values).where(eq(items.id, data.id));
  else await db.insert(items).values(values);
  revalidatePath("/admin/product");
  revalidatePath("/app/dashboard/products");
}

export async function buyShopProduct(itemId: string, quantity = 1) {
  const actor = await requireRole("user");
  return transferProduct({ actorId: actor.id, recipientId: actor.id, itemId, quantity, kind: "purchase" });
}

export async function giftShopProduct(itemId: string, recipientEmail: string, quantity = 1) {
  const actor = await requireRole("user");
  const email = z.string().trim().email().max(254).parse(recipientEmail).toLowerCase();
  const recipient = (await getDb().select({ id: users.id }).from(users).where(and(sql`lower(${users.email}) = ${email}`, eq(users.role, "user"))).limit(1))[0];
  if (!recipient || recipient.id === actor.id) throw new Error("Enter another registered user's email address.");
  return transferProduct({ actorId: actor.id, recipientId: recipient.id, itemId, quantity, kind: "gift" });
}

export async function equipProfileBorder(itemId: string | null) {
  const user = await requireRole("user");
  if (!itemId) {
    await getDb().update(users).set({ avatarBorderUrl: null }).where(eq(users.id, user.id));
    revalidatePath("/app/dashboard/profile");
    revalidatePath("/app/dashboard/products");
    return;
  }

  const id = z.string().uuid().parse(itemId);
  const border = (await getDb().select({ imageUrl: items.imageUrl }).from(userItems)
    .innerJoin(items, eq(items.id, userItems.itemId))
    .where(and(eq(userItems.userId, user.id), eq(userItems.itemId, id), eq(items.isProfileBorder, true), eq(items.isActive, true)))
    .limit(1))[0];
  if (!border?.imageUrl) throw new Error("You need to own an available profile border before equipping it.");

  await getDb().update(users).set({ avatarBorderUrl: border.imageUrl }).where(eq(users.id, user.id));
  revalidatePath("/app/dashboard/profile");
  revalidatePath("/app/dashboard/products");
}

async function transferProduct({ actorId, recipientId, itemId, quantity, kind }: { actorId: string; recipientId: string; itemId: string; quantity: number; kind: "purchase" | "gift" }) {
  const id = z.string().uuid().parse(itemId);
  const amount = z.number().int().min(1).max(10).parse(quantity);
  const db = getDb();
  const product = (await db.select({ id: items.id, priceXp: items.priceXp, purchaseMode: items.purchaseMode }).from(items).where(and(eq(items.id, id), eq(items.isActive, true), eq(items.isProfileBorder, true))).limit(1))[0];
  if (!product || (kind === "gift" && product.purchaseMode === "purchase") || (kind === "purchase" && product.purchaseMode === "gift")) throw new Error("This product is not available for this action.");

  // One SQL statement keeps the XP debit, inventory grant, and receipt atomic.
  const result = await db.execute(sql`
    WITH selected_item AS (
      SELECT id, price_xp FROM items
      WHERE id = ${id}::uuid AND is_active = true AND is_profile_border = true
        AND purchase_mode IN ('both', ${kind})
    ), charged AS (
      UPDATE users
      SET xp = xp - ((SELECT price_xp FROM selected_item) * ${amount})
      WHERE id = ${actorId}::uuid
        AND xp >= ((SELECT price_xp FROM selected_item) * ${amount})
      RETURNING id
    ), granted AS (
      INSERT INTO user_items (user_id, item_id, quantity)
      SELECT ${recipientId}::uuid, selected_item.id, ${amount}
      FROM selected_item CROSS JOIN charged
      ON CONFLICT (user_id, item_id)
      DO UPDATE SET quantity = user_items.quantity + EXCLUDED.quantity
      RETURNING item_id
    ), logged AS (
      INSERT INTO product_transactions (actor_id, recipient_id, item_id, kind, quantity, xp_spent)
      SELECT ${actorId}::uuid, ${recipientId}::uuid, selected_item.id, ${kind}, ${amount}, selected_item.price_xp * ${amount}
      FROM selected_item INNER JOIN granted ON granted.item_id = selected_item.id
      RETURNING id
    )
    SELECT id FROM logged
  `);
  if (!result.rows.length) {
    const account = (await db.select({ xp: users.xp }).from(users).where(eq(users.id, actorId)).limit(1))[0];
    if (account && account.xp < product.priceXp * amount) throw new Error("You do not have enough XP for this product.");
    throw new Error("The product transaction could not be completed. Refresh and try again.");
  }

  revalidatePath("/app/dashboard/products");
  revalidatePath("/app/dashboard/inventory");
  revalidatePath("/app/dashboard/profile");
  revalidatePath("/app/dashboard");
  return { xpSpent: product.priceXp * amount };
}
