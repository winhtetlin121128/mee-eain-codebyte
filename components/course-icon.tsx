import { OfficialBrandLogo } from "@/components/official-brand-logo";
import { getCourseOfficialLogo, getPlatformLogoCandidates } from "@/lib/course-brand";

function brandFallback(slug: string, label: string, title: string) {
  const exact: Record<string, string> = { javascript: "JS", cplusplus: "C++", python: "Py", postgresql: "PG", pandas: "Pd", react: "R", linux: "Tux", github: "GH", git: "Git", amazonwebservices: "AWS", docker: "D", playwright: "PW", figma: "F", comptia: "CompTIA", tryhackme: "THM", hackthebox: "HTB", mitreattck: "ATT&CK", ycombinator: "Y", nasa: "NASA", google: "Google" };
  if (exact[slug]) return exact[slug];
  const initials = title.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  return initials || label.slice(0, 3).toUpperCase();
}

export function CourseIcon({ title, description, imageUrl, sourceUrl, courseLogoUrl, techSlug, platformLogoUrl, platformDomain, className }: { title: string; description: string; imageUrl?: string | null; sourceUrl?: string | null; courseLogoUrl?: string | null; techSlug?: string | null; platformLogoUrl?: string | null; platformDomain?: string | null; className: string }) {
  const brand = getCourseOfficialLogo(title, description, sourceUrl);
  const platformUrls = getPlatformLogoCandidates(title, sourceUrl);
  const urls = [...new Set([courseLogoUrl, brand.url, platformLogoUrl, ...platformUrls, imageUrl].filter((url): url is string => Boolean(url)))];
  const slug = techSlug || brand.slug;
  return <span className={className} data-course-icon={slug || "provider"} data-platform-domain={platformDomain || undefined}>
    <OfficialBrandLogo sources={urls} label={brand.label} fallbackText={brandFallback(slug, brand.label, title)} className="course-official-logo" />
  </span>;
}
