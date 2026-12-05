"use client";

import { useState } from "react";

export function OfficialBrandLogo({ sources, label, fallbackText, className }: { sources: string[]; label: string; fallbackText: string; className: string }) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const source = sources[sourceIndex];
  return <span className={className} title={label} aria-label={`${label} logo`}>
    {source ? <img src={source} alt="" loading="lazy" decoding="async" onError={() => setSourceIndex((index) => index + 1)} /> : <span className="official-brand-fallback" aria-hidden="true">{fallbackText}</span>}
  </span>;
}
