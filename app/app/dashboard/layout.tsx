import { requireRole } from "@/lib/guards";
import { getStreakSnapshot } from "@/lib/records";
import { StreakClaimPrompt } from "@/components/streak-claim-prompt";
export const dynamic = "force-dynamic";
export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) { const user = await requireRole("user"); const streak = await getStreakSnapshot(user.id, user.timeZone); return <><StreakClaimPrompt {...streak} /><div className="user-dashboard-theme"><div className="user-dashboard-shell"><main className="main-content">{children}</main></div></div></>; }
