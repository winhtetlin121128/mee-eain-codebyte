import Link from "next/link";
import { requireRole } from "@/lib/guards";
import { AppIcon } from "@/components/icons";
import { getStreakSnapshot } from "@/lib/records";
import { StreakClaimPrompt } from "@/components/streak-claim-prompt";
export const dynamic = "force-dynamic";
const links = [["Dashboard", "/admin", "overview"], ["Post", "/admin/post", "post"], ["User", "/admin/user", "users"], ["Course", "/admin/course", "courses"], ["Product", "/admin/product", "products"], ["Community", "/admin/community", "community"], ["Job", "/admin/job", "jobs"], ["Game", "/admin/game", "game"], ["Report", "/admin/report", "report"], ["Profile", "/admin/profile", "profile"], ["Rankings", "/admin/ranking", "achievement"]] as const;
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) { const user = await requireRole("admin"); const streak = await getStreakSnapshot(user.id, user.timeZone); return <><StreakClaimPrompt {...streak} /><header className="top-nav"><Link className="logo" href="/admin">Mee-Eain<span className="cursor">_</span></Link><div className="row"><span>{user.name}</span><span className="badge">Admin</span><form action="/api/auth/logout" method="post"><button className="button button-ghost">Sign out</button></form></div></header><div className="app-shell"><aside className="sidebar"><nav className="side-nav">{links.map(([name, href, icon]) => <Link key={href} className="side-link" href={href}><AppIcon name={icon} className="icon" />{name}</Link>)}</nav></aside><main className="main-content">{children}</main></div></>; }
