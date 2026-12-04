import Link from "next/link";
import { MenuIcon } from "@/components/icons";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function UserLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireRole("user");
  return <><header className="top-nav user-app-top-nav"><Link className="logo" href="/app">Mee-Eain<span className="cursor">_</span></Link><nav className="row hide-mobile"><Link href="/app/dashboard">Dashboard</Link><Link href="/app/activities">Activities</Link><form action="/api/auth/logout" method="post"><button className="button button-ghost">Sign out</button></form></nav><details className="mobile-nav"><summary aria-label="Open menu"><MenuIcon className="icon" /></summary><div className="panel stack"><Link href="/app/dashboard">Dashboard</Link><Link href="/app/activities">Activities</Link><form action="/api/auth/logout" method="post"><button className="button button-ghost">Sign out</button></form></div></details></header>{children}</>;
}
