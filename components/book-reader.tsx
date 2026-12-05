"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { recordBookReading } from "@/lib/actions/user";

type ReaderProgress = { readSeconds: number; xpAwarded: number };

function formatReadTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export function BookReader({ bookId, title, fileUrl, initialProgress }: { bookId: string; title: string; fileUrl: string; initialProgress: ReaderProgress }) {
  const [progress, setProgress] = useState(initialProgress);
  const [saveError, setSaveError] = useState("");
  const inFlight = useRef(false);

  const pulse = useCallback(async (active: boolean) => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const next = await recordBookReading(bookId, active);
      setProgress({ readSeconds: next.readSeconds, xpAwarded: next.xpAwarded });
      setSaveError("");
    } catch {
      setSaveError("Reading progress could not be saved. It will retry while this book is open.");
    } finally {
      inFlight.current = false;
    }
  }, [bookId]);

  useEffect(() => {
    const isActive = () => document.visibilityState === "visible" && document.hasFocus();
    const syncFocus = () => { void pulse(isActive()); };
    const interval = window.setInterval(() => { if (isActive()) void pulse(true); }, 15_000);
    document.addEventListener("visibilitychange", syncFocus);
    window.addEventListener("focus", syncFocus);
    window.addEventListener("blur", syncFocus);
    void pulse(isActive());
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", syncFocus);
      window.removeEventListener("focus", syncFocus);
      window.removeEventListener("blur", syncFocus);
    };
  }, [pulse]);

  return <main className="book-reader-page">
    <Link className="course-back-link" href="/app/dashboard/courses">← Back to library</Link>
    <header className="book-reader-header"><div><p className="eyebrow">Reading room · Active session</p><h1>{title}</h1><p>Keep this page open and focused while you read. Your time is saved automatically.</p></div><div className="book-reader-stats"><span>◷ {formatReadTime(progress.readSeconds)} read</span><strong>✦ {progress.xpAwarded} / 100 XP</strong><small>1 XP for each active minute</small></div></header>
    <div className="book-reader-progress" role="progressbar" aria-label="Book XP progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.xpAwarded}><span style={{ width: `${progress.xpAwarded}%` }} /></div>
    <section className="book-reader-frame" aria-label={`${title} PDF reader`}><iframe title={`${title} PDF`} src={fileUrl} /></section>
    <div className="book-reader-footer"><span>Progress is tied to this account and book.</span><a href={fileUrl} target="_blank" rel="noreferrer">Open PDF in a new tab ↗</a></div>
    {saveError && <p className="book-reader-error" role="status">{saveError}</p>}
  </main>;
}
