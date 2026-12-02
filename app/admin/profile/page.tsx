import { PersonalRecords } from "@/components/personal-records";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function AdminProfilePage() { const user = await requireRole("admin"); return <div className="stack"><div><p className="eyebrow">Your account</p><h1 className="page-title">Profile & achievements</h1><p className="muted">{user.name} · Admin</p></div><PersonalRecords userId={user.id} rankingHref="/admin/ranking" /></div>; }
