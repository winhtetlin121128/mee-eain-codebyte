import "server-only";
import { redirect } from "next/navigation";
import { getSession, type AppUser } from "@/lib/session";
import type { UserRole } from "@/lib/types";

export async function requireRole(role: UserRole): Promise<AppUser> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.user.role !== role) redirect(session.user.role === "user" ? "/app" : `/${session.user.role}`);
  return session.user;
}
