import { ProfileForm } from "@/components/profile-form";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function ProfilePage() { const user = await requireRole("user"); return <div><p className="eyebrow">Your account</p><h1 className="page-title">Profile</h1><ProfileForm name={user.name} bio={user.bio} email={user.email} role={user.role} /></div>; }
