import "server-only";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth/server";
import { getOrCreateAppUser } from "@/lib/auth/app-user";
import { users } from "@/db/schema";

export type AppUser = typeof users.$inferSelect;
const cookieName = "me_session";
export async function setSessionToken(userId: string) {
  const jar = await cookies();
  jar.set(cookieName, userId, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 14 });
}
export async function clearSession() { const jar = await cookies(); jar.delete(cookieName); }
export async function getSession(): Promise<{ user: AppUser } | null> {
  try {
    const appSessionId = (await cookies()).get(cookieName)?.value;
    if (!appSessionId) return null;
    const { data, error } = await auth.getSession();
    if (error || !data?.user?.id || !data.user.email) return null;
    const user = await getOrCreateAppUser({ id: data.user.id, email: data.user.email, name: data.user.name });
    if (appSessionId !== user.id) return null;
    return { user };
  } catch { return null; }
}
