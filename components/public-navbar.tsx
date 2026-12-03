"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { LearnDropdown } from "@/components/learn-dropdown";
import { SmoothScrollLink } from "@/components/smooth-scroll-link";

const links = [
  ["Home", "hero"],
  ["Explore", "opportunities"],
  ["About", "about"],
  ["Pricing", "pricing"]
] as const;

export function PublicNavbar() {
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    let frame = 0;

    function updateActiveSection() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const navOffset = document.querySelector(".public-nav-shell")?.getBoundingClientRect().height ?? 80;
        const marker = window.scrollY + navOffset + 1;
        const current = [...links]
          .map(([, id]) => document.getElementById(id))
          .filter((section): section is HTMLElement => section instanceof HTMLElement)
          .filter((section) => section.getBoundingClientRect().top + window.scrollY <= marker)
          .at(-1);

        setActiveSection(current?.id ?? "hero");
      });
    }

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  function navLink([label, id]: (typeof links)[number]) {
    return (
      <SmoothScrollLink
        key={label}
        href={`#${id}`}
        aria-current={activeSection === id ? "location" : undefined}
      >
        {label}
      </SmoothScrollLink>
    );
  }

  return (
    <header className="public-nav-shell">
      <nav className="public-nav" aria-label="Main navigation">
        <Logo />
        <div className="public-nav-links">
          {links.slice(0, 1).map(navLink)}
          <LearnDropdown />
          {links.slice(1).map(navLink)}
        </div>
        <Link className="public-nav-login" href="/login">Login</Link>
      </nav>
    </header>
  );
}
