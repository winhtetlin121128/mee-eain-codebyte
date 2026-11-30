"use client";

import type { ReactNode, MouseEvent } from "react";
import Link from "next/link";

type SmoothScrollLinkProps = {
  href: `#${string}`;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
};

export function SmoothScrollLink({ href, children, className, ...props }: SmoothScrollLinkProps) {
  function scrollToTarget(event: MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById(href.slice(1));
    if (!target) return;

    event.preventDefault();
    window.history.replaceState(null, "", href);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  return <Link href={href} className={className} onClick={scrollToTarget} {...props}>{children}</Link>;
}
