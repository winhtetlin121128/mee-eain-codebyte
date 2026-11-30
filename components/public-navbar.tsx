import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { LearnDropdown } from "@/components/learn-dropdown";
import { SmoothScrollLink } from "@/components/smooth-scroll-link";

const links = [
  ["Home", "guide"],
  ["Guide", "guide"],
  ["Explore", "explore"],
  ["About", "about"],
  ["Pricing", "pricing"],
] as const;

export function PublicNavbar() {
  function navLink([label, id]: (typeof links)[number]) {
    return <SmoothScrollLink key={label} href={`#${id}`}>{label}</SmoothScrollLink>;
  }

  return (
    <header className="public-nav-shell">
      <nav className="public-nav" aria-label="Main navigation">
        <Logo />
        <div className="public-nav-links">
          {links.slice(0, 2).map(navLink)}
          <LearnDropdown />
          {links.slice(2).map(navLink)}
        </div>
        <Link className="public-nav-login" href="/login">Login</Link>
      </nav>
    </header>
  );
}
