import "server-only";
import { eq } from "drizzle-orm";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { getEnv } from "@/lib/env";

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

export async function getOrCreateAppUser(token: string) {
  const env = getEnv();
  jwks ??= createRemoteJWKSet(new URL(env.NEON_AUTH_JWKS_URL));
  const issuer = new URL(env.NEON_AUTH_URL).origin;
  const { payload } = await jwtVerify(token, jwks, { algorithms: ["EdDSA"], issuer, audience: issuer });
  const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
  const authId = typeof payload.sub === "string" ? payload.sub : "";
  if (!email || !authId) throw new Error("Neon Auth did not return a verified email identity.");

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

  const name = typeof payload.name === "string" && payload.name.trim() ? payload.name.trim() : email.split("@")[0];
  const [created] = await db.insert(users).values({ email, authId, name }).returning();
  if (!created) throw new Error("Could not create the app profile for this account.");
  return created;
}
