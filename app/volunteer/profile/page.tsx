import { PersonalRecords } from "@/components/personal-records";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function VolunteerProfilePage() { const user = await requireRole("volunteer"); return <div className="stack"><div><p className="eyebrow">Your account</p><h1 className="page-title">Profile & achievements</h1><p className="muted">{user.name} · Volunteer</p></div><PersonalRecords userId={user.id} rankingHref="/volunteer/ranking" /></div>; }
