import Link from "next/link";
import { requireRole } from "@/lib/guards";
import { DashboardSideNav } from "@/components/dashboard-side-nav";
import { getStreakSnapshot } from "@/lib/records";
import { StreakClaimPrompt } from "@/components/streak-claim-prompt";
import { count, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { jobs, scholarships } from "@/db/schema";
export const dynamic = "force-dynamic";
const links = [["Dashboard", "/admin", "overview"], ["Post", "/admin/post", "post"], ["User", "/admin/user", "users"], ["Course", "/admin/course", "courses"], ["Product", "/admin/product", "products"], ["Community", "/admin/community", "community"], ["Scholarships", "/admin/scholarship", "courses"], ["Jobs", "/admin/job", "jobs"], ["Game", "/admin/game", "game"], ["Report", "/admin/report", "report"], ["Profile", "/admin/profile", "profile"], ["Rankings", "/admin/ranking", "achievement"]] as const;
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) { const user = await requireRole("admin"); const [streak, scholarshipCount, jobCount] = await Promise.all([getStreakSnapshot(user.id, user.timeZone), getDb().select({ value: count() }).from(scholarships).where(inArray(scholarships.status, ["Open Now", "Rolling"])), getDb().select({ value: count() }).from(jobs).where(inArray(jobs.status, ["Open Now", "Rolling"]))]); const counts = { "/admin/scholarship": Number(scholarshipCount[0]?.value ?? 0), "/admin/job": Number(jobCount[0]?.value ?? 0) }; const items = links.map(([label, href, icon]) => [label, href, icon, counts[href as keyof typeof counts]] as const); return <><StreakClaimPrompt {...streak} /><header className="top-nav"><Link className="logo" href="/admin">Mee-Eain<span className="cursor">_</span></Link><div className="row"><span>{user.name}</span><span className="badge">Admin</span><form action="/api/auth/logout" method="post"><button className="button button-ghost">Sign out</button></form></div></header><div className="app-shell"><aside className="sidebar"><DashboardSideNav items={items} /></aside><main className="main-content">{children}</main></div></>; }
