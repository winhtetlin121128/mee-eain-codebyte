import "server-only";
import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { eq } from "drizzle-orm";
import { getEnv } from "@/lib/env";
import { getDb } from "@/db";
import { users } from "@/db/schema";

export type AppUser = typeof users.$inferSelect;
const cookieName = "me_session";
let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
export async function setSessionToken(token: string) {
  const jar = await cookies();
  jar.set(cookieName, token, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 14 });
}
export async function clearSession() { const jar = await cookies(); jar.delete(cookieName); }
export async function getSession(): Promise<{ user: AppUser } | null> {
  try {
    const sessionCookie = (await cookies()).get(cookieName)?.value;
    if (!sessionCookie) return null;
    const env = getEnv();
    jwks ??= createRemoteJWKSet(new URL(env.NEON_AUTH_JWKS_URL));
    const cookieValue = sessionCookie.includes("=") ? sessionCookie.slice(sessionCookie.indexOf("=") + 1) : sessionCookie;
    let token = cookieValue;
    if (cookieValue.split(".").length !== 3) {
      const response = await fetch(`${env.NEON_AUTH_URL.replace(/\/$/, "")}/get-session`, { headers: { cookie: sessionCookie, origin: env.APP_URL }, cache: "no-store" });
      if (!response.ok) return null;
      token = response.headers.get("set-auth-jwt") ?? "";
      if (!token) return null;
    }
    const authOrigin = new URL(env.NEON_AUTH_URL).origin;
    const { payload } = await jwtVerify(token, jwks, { algorithms: ["EdDSA"], issuer: authOrigin, audience: authOrigin });
    const email = typeof payload.email === "string" ? payload.email : null;
    const authId = typeof payload.sub === "string" ? payload.sub : null;
    if (!email && !authId) return null;
    const db = getDb();
    let user = authId ? (await db.select().from(users).where(eq(users.authId, authId)).limit(1))[0] : undefined;
    if (!user && email) user = (await db.select().from(users).where(eq(users.email, email)).limit(1))[0];
    if (user && authId && user.authId !== authId) {
      await db.update(users).set({ authId }).where(eq(users.id, user.id));
      user = { ...user, authId };
    }
    return user ? { user } : null;
  } catch { return null; }
}
