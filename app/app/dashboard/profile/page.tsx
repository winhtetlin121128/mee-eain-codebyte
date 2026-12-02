import { RoleProfile } from "@/components/role-profile";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function ProfilePage() { const user = await requireRole("user"); return <RoleProfile user={user} rankingHref="/app/dashboard/ranking" />; }
