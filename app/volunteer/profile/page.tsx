import { RoleProfile } from "@/components/role-profile";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function VolunteerProfilePage() { const user = await requireRole("volunteer"); return <RoleProfile user={user} rankingHref="/volunteer/ranking" />; }
