import Link from "next/link";
import { AppIcon } from "@/components/icons";
import { requireRole } from "@/lib/guards";
import { getStreakSnapshot } from "@/lib/records";
import { StreakClaimPrompt } from "@/components/streak-claim-prompt";
export const dynamic = "force-dynamic";
const tabs = [["Overview", "/app/dashboard", "overview"], ["Courses", "/app/dashboard/courses", "courses"], ["Community", "/app/dashboard/community", "community"], ["Product", "/app/dashboard/products", "products"], ["Profile", "/app/dashboard/profile", "profile"], ["Inventory", "/app/dashboard/inventory", "inventory"], ["Bottle", "/app/dashboard/bottle", "bottle"], ["Achievements", "/app/dashboard/achievements", "achievement"], ["Rankings", "/app/dashboard/ranking", "achievement"], ["Chat", "/app/dashboard/chat", "chat"]] as const;
export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) { const user = await requireRole("user"); const streak = await getStreakSnapshot(user.id, user.timeZone); return <><StreakClaimPrompt {...streak} /><div className="user-dashboard-theme"><div className="app-shell user-dashboard-shell"><aside className="sidebar"><nav className="side-nav">{tabs.map(([label, href, icon]) => <Link key={href} className="side-link" href={href}><AppIcon name={icon} className="icon" />{label}</Link>)}</nav></aside><main className="main-content">{children}</main></div></div></>; }
