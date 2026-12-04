import { RoleProfile } from "@/components/role-profile";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function AdminProfilePage() { const user = await requireRole("admin"); return <RoleProfile user={user} rankingHref="/admin/ranking" />; }
