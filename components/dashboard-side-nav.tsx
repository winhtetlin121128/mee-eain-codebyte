"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon, type AppIconName } from "@/components/icons";

type SideNavItem = readonly [label: string, href: string, icon: AppIconName];

export function DashboardSideNav({ items }: { items: readonly SideNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="side-nav" aria-label="Dashboard navigation">
      {items.map(([label, href, icon]) => {
        const exactRoute = href === "/admin" || href === "/volunteer" || href === "/app/dashboard";
        const active = pathname === href || (!exactRoute && pathname.startsWith(`${href}/`));

        return (
          <Link
            key={href}
            className={`side-link${active ? " active" : ""}`}
            href={href}
            aria-current={active ? "page" : undefined}
          >
            <AppIcon name={icon} className="icon" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
