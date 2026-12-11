"use client";

import { OfficialBrandLogo } from "@/components/official-brand-logo";
import { getPlatformLogoCandidates, getPlatformOfficialLogo } from "@/lib/course-brand";

export function CourseSourceBadge({ title, url, compact = false, platformLogoUrl, platformDomain }: { title: string; url?: string | null; compact?: boolean; platformLogoUrl?: string | null; platformDomain?: string | null }) {
  if (!url) return null;
  const platform = getPlatformOfficialLogo(title, url);
  const urls = [...new Set([platformLogoUrl, platform.logoUrl, ...getPlatformLogoCandidates(title, url)].filter((value): value is string => Boolean(value)))];
  const kind = !url ? "path" : platform.domain === "youtube.com" ? "video" : "resource";
  return <span className={`course-source-badge course-source-${kind}${compact ? " is-compact" : ""}`} title={`Course source: ${platform.label}`} data-platform-domain={platformDomain || platform.domain}>
    <OfficialBrandLogo sources={urls} label={platform.label} fallbackText={platform.label.slice(0, 4)} className="course-source-logo" />
    <span>{platform.label}</span>
  </span>;
}
