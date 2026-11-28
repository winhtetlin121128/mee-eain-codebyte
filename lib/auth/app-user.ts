import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";

export async function getOrCreateAppUser(identity: { id: string; email: string; name?: string | null }) {
  const email = identity.email.trim().toLowerCase();
  const authId = identity.id;
  if (!email || !authId) throw new Error("Neon Auth did not return a valid email identity.");

  const db = getDb();
  let user = (await db.select().from(users).where(eq(users.authId, authId)).limit(1))[0];
  if (!user) user = (await db.select().from(users).where(eq(users.email, email)).limit(1))[0];
  if (user) {
    if (user.authId !== authId) {
      await db.update(users).set({ authId }).where(eq(users.id, user.id));
      user = { ...user, authId };
    }
    return user;
  }

  const name = identity.name?.trim() || email.split("@")[0];
  const [created] = await db.insert(users).values({ email, authId, name }).returning();
  if (!created) throw new Error("Could not create the app profile for this account.");
  return created;
}
