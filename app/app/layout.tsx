import Link from "next/link";
import { AppIcon, MenuIcon } from "@/components/icons";
import { LanternGlyph } from "@/components/lantern-glyph";
import { requireRole } from "@/lib/guards";
import { count, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { jobs, scholarships } from "@/db/schema";
export const dynamic = "force-dynamic";
export default async function UserLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireRole("user");
  const [scholarshipCount, jobCount] = await Promise.all([
    getDb().select({ value: count() }).from(scholarships).where(inArray(scholarships.status, ["Open Now", "Rolling"])),
    getDb().select({ value: count() }).from(jobs).where(inArray(jobs.status, ["Open Now", "Rolling"])),
  ]);
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "M";
  const scholarshipsOpen = Number(scholarshipCount[0]?.value ?? 0);
  const jobsOpen = Number(jobCount[0]?.value ?? 0);
  return <><header className="top-nav user-app-top-nav">
    <Link className="logo" href="/app/dashboard">Mee-Eain<span className="cursor">_</span></Link>
    <nav className="user-main-nav" aria-label="Main navigation">
      <Link className="user-nav-home" href="/app/dashboard">Home</Link>
      <details className="user-nav-dropdown"><summary>Learn <span aria-hidden="true">⌄</span></summary><div className="user-nav-menu">
        <Link href="/app/dashboard/courses"><AppIcon name="courses" className="icon" />Courses</Link><Link href="/app/dashboard/achievements"><AppIcon name="achievement" className="icon" />Achievements</Link><Link href="/app/dashboard/ranking"><AppIcon name="achievement" className="icon" />Rankings</Link><Link href="/app/dashboard/inventory"><AppIcon name="inventory" className="icon" />Inventory</Link><Link href="/app/dashboard/products"><AppIcon name="products" className="icon" />Profile items</Link><Link href="/app/dashboard/bottle"><LanternGlyph className="lantern-nav-glyph" />Lantern messages</Link>
      </div></details>
      <details className="user-nav-dropdown"><summary>Explore <span aria-hidden="true">⌄</span></summary><div className="user-nav-menu">
        <Link href="/app/dashboard/scholarships"><AppIcon name="courses" className="icon" />Scholarships{scholarshipsOpen > 0 && <span className="user-nav-count">{scholarshipsOpen}</span>}</Link><Link href="/app/dashboard/jobs"><AppIcon name="jobs" className="icon" />Jobs &amp; internships{jobsOpen > 0 && <span className="user-nav-count">{jobsOpen}</span>}</Link>
      </div></details>
      <Link href="/app/dashboard/community">Community</Link><Link href="/app/dashboard/chat">Chat</Link><Link href="/app/dashboard/profile">Profile</Link>
    </nav>
    <div className="user-nav-account"><Link className="user-nav-avatar" href="/app/dashboard/profile" aria-label={`Profile for ${user.name}`}>{initials}</Link><form action="/api/auth/logout" method="post"><button className="user-nav-signout">Sign out</button></form></div>
    <details className="mobile-nav user-mobile-nav"><summary aria-label="Open menu"><MenuIcon className="icon" /></summary><div className="user-mobile-menu"><Link href="/app/dashboard">Home</Link><Link href="/app/dashboard/courses">Courses</Link><Link href="/app/dashboard/scholarships">Scholarships <span className="user-nav-count">{scholarshipsOpen}</span></Link><Link href="/app/dashboard/jobs">Jobs &amp; internships <span className="user-nav-count">{jobsOpen}</span></Link><Link href="/app/dashboard/achievements">Achievements</Link><Link href="/app/dashboard/ranking">Rankings</Link><Link href="/app/dashboard/community">Community</Link><Link href="/app/dashboard/chat">Chat</Link><Link href="/app/dashboard/profile">Profile</Link><Link href="/app/dashboard/inventory">Inventory</Link><Link href="/app/dashboard/products">Profile items</Link><Link href="/app/dashboard/bottle"><LanternGlyph className="lantern-nav-glyph" />Lantern messages</Link><form action="/api/auth/logout" method="post"><button className="user-nav-signout">Sign out</button></form></div></details>
  </header>{children}</>;
}
