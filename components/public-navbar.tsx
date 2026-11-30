"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { LearnDropdown } from "@/components/learn-dropdown";

const links = [
  ["Home", "home"],
  ["Guide", "guide"],
  ["Explore", "explore"],
  ["About", "about"],
  ["Pricing", "pricing"],
] as const;

export function PublicNavbar({ onNavigate }: { onNavigate: (id: string) => void }) {
  function navLink([label, id]: (typeof links)[number]) {
    return <Link key={label} href={`#${id}`} onClick={(event) => { event.preventDefault(); onNavigate(id); }}>{label}</Link>;
  }

  return (
    <header className="public-nav-shell">
      <nav className="public-nav" aria-label="Main navigation">
        <Logo />
        <div className="public-nav-links">
          {links.slice(0, 2).map(navLink)}
          <LearnDropdown onNavigate={onNavigate} />
          {links.slice(2).map(navLink)}
        </div>
        <Link className="public-nav-login" href="/login">Login</Link>
      </nav>
    </header>
  );
}
