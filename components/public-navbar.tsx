import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { LearnDropdown } from "@/components/learn-dropdown";

const links = [
  ["Home", "/"],
  ["Guide", "/#guide"],
  ["Explore", "/#explore"],
  ["About", "/#about"],
  ["Pricing", "/#pricing"],
] as const;

export function PublicNavbar() {
  return (
    <header className="public-nav-shell">
      <nav className="public-nav" aria-label="Main navigation">
        <Logo />
        <div className="public-nav-links">
          {links.slice(0, 2).map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
          <LearnDropdown />
          {links.slice(2).map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
        </div>
        <Link className="public-nav-login" href="/login">Login</Link>
      </nav>
    </header>
  );
}
