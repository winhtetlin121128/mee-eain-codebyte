"use client";

import { useState } from "react";

export function ShareProfileButton({ name, xp }: { name: string; xp: number }) {
  const [notice, setNotice] = useState("");
  async function share() {
    const text = `${name} has earned ${xp.toLocaleString()} XP on Mee-Eain.`;
    try {
      if (navigator.share) await navigator.share({ title: `${name} · Mee-Eain`, text });
      else { await navigator.clipboard.writeText(text); setNotice("Profile summary copied"); window.setTimeout(() => setNotice(""), 2200); }
    } catch { setNotice("Could not share profile"); window.setTimeout(() => setNotice(""), 2200); }
  }
  return <><button type="button" className="profile-share-button" onClick={share} aria-label="Share profile summary" title="Share profile summary"><span aria-hidden="true">↥</span></button>{notice && <span className="profile-share-notice" role="status">{notice}</span>}</>;
}
