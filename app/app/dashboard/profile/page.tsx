import { ProfileForm } from "@/components/profile-form";
import { PersonalRecords } from "@/components/personal-records";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function ProfilePage() { const user = await requireRole("user"); return <div className="stack"><div><p className="eyebrow">Your account</p><h1 className="page-title">Profile</h1></div><ProfileForm name={user.name} bio={user.bio} email={user.email} role={user.role} /><PersonalRecords userId={user.id} rankingHref="/app/dashboard/ranking" /></div>; }
