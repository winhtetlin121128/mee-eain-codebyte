import { requireRole } from "@/lib/guards";
import Link from "next/link";
import { DashboardSideNav } from "@/components/dashboard-side-nav";
import { getStreakSnapshot } from "@/lib/records";
import { StreakClaimPrompt } from "@/components/streak-claim-prompt";
export const dynamic = "force-dynamic";
const links = [["Dashboard", "/volunteer", "overview"], ["Post", "/volunteer/post", "post"], ["Course", "/volunteer/courses", "courses"], ["Chat", "/volunteer/chat", "chat"], ["Community", "/volunteer/community", "community"], ["Profile", "/volunteer/profile", "profile"], ["Rankings", "/volunteer/ranking", "achievement"]] as const;
export default async function VolunteerLayout({ children }: Readonly<{ children: React.ReactNode }>) { const user = await requireRole("volunteer"); const streak = await getStreakSnapshot(user.id, user.timeZone); return <><StreakClaimPrompt {...streak} /><header className="top-nav"><Link className="logo" href="/volunteer">Mee-Eain<span className="cursor">_</span></Link><div className="row"><span>{user.name}</span><span className="badge">Volunteer</span><form action="/api/auth/logout" method="post"><button className="button button-ghost">Sign out</button></form></div></header><div className="app-shell"><aside className="sidebar"><DashboardSideNav items={links} /></aside><main className="main-content">{children}</main></div></>; }
