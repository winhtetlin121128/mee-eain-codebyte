"use client";

import { useState } from "react";
import { AppIcon } from "@/components/icons";
import { getCourseIcon, getCourseLogoUrls, getCoursePlatform } from "@/lib/course-catalog";
import type { CourseIconName } from "@/lib/course-catalog";

const iconColors: Record<CourseIconName, string> = {
  shield: "#78a9ff", database: "#83c8ff", code: "#8af75d", chart: "#ffd16a", terminal: "#82f0c1",
  robot: "#ffb86b", palette: "#e5a7ff", cloud: "#83c8ff", network: "#a9c5ff", compass: "#ffd16a",
  globe: "#6fe0b2", atom: "#c3a6ff", branch: "#ff9e9e", puzzle: "#8af75d", book: "#83c8ff",
};

export function CourseIcon({ title, description, imageUrl, sourceUrl, className }: { title: string; description: string; imageUrl?: string | null; sourceUrl?: string | null; className: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [sourceLogoIndex, setSourceLogoIndex] = useState(0);
  const icon = getCourseIcon(title, description);
  const logoUrls = getCourseLogoUrls(sourceUrl);
  const source = getCoursePlatform(title, sourceUrl);
  const fallbackIcon = source.kind === "video" ? "youtube" : icon;
  const markColor = source.kind === "video" ? "#ff4040" : iconColors[icon];
  return <span className={className} data-course-icon={icon} data-course-source={source.kind} aria-hidden="true" style={{ color: markColor }}>
    {sourceLogoIndex < logoUrls.length ? <img src={logoUrls[sourceLogoIndex]} alt="" loading="lazy" decoding="async" onError={() => setSourceLogoIndex((index) => index + 1)} /> : imageUrl && !imageFailed ? <img src={imageUrl} alt="" loading="lazy" decoding="async" onError={() => setImageFailed(true)} /> : <AppIcon name={fallbackIcon} className="icon" />}
  </span>;
}
