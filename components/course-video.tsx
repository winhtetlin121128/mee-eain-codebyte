"use client";
import { useEffect, useRef, useState } from "react";
import { recordCourseWatch } from "@/lib/actions/user";

export type VideoCourse = { id: string; videoUrl: string | null; videoDurationSeconds: number | null };
type Player = { getCurrentTime: () => number; getDuration: () => number; getPlayerState: () => number; destroy: () => void };
type YouTubeApi = { Player: new (element: HTMLElement, options: Record<string, unknown>) => Player };
declare global { interface Window { YT?: YouTubeApi; onYouTubeIframeAPIReady?: () => void } }
let apiPromise: Promise<YouTubeApi> | null = null;
function youtubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) apiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { previous?.(); if (window.YT) resolve(window.YT); };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script"); script.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(script);
    }
  });
  return apiPromise;
}
function videoId(url: string) { try { const parsed = new URL(url); return parsed.hostname === "youtu.be" ? parsed.pathname.slice(1) : parsed.searchParams.get("v") ?? parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null; } catch { return null; } }
function formatTime(seconds: number) { const safe = Math.max(0, Math.floor(seconds)); return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`; }

export function CourseVideo({ course, initialWatched, initialProgress }: { course: VideoCourse; initialWatched: number; initialProgress: number }) {
  const mountRef = useRef<HTMLDivElement>(null); const playerRef = useRef<Player | null>(null); const watchedRef = useRef(initialWatched); const lastTimeRef = useRef<number | null>(null); const lastSyncRef = useRef(0);
  const [watched, setWatched] = useState(initialWatched); const [progress, setProgress] = useState(initialProgress); const [duration, setDuration] = useState(course.videoDurationSeconds ?? 0);
  useEffect(() => {
    const id = course.videoUrl ? videoId(course.videoUrl) : null; if (!mountRef.current || !id) return;
    let poll: ReturnType<typeof setInterval> | undefined; let disposed = false;
    void youtubeApi().then((YT) => {
      if (disposed || !mountRef.current) return;
      playerRef.current = new YT.Player(mountRef.current, { videoId: id, playerVars: { rel: 0, modestbranding: 1 }, events: { onReady: () => {
        poll = setInterval(() => {
          const player = playerRef.current; if (!player || player.getPlayerState() !== 1) { lastTimeRef.current = null; return; }
          const current = player.getCurrentTime(); const length = Math.floor(player.getDuration()); if (length > 0) setDuration(length);
          if (lastTimeRef.current !== null) { const delta = current - lastTimeRef.current; if (delta > 0 && delta <= 2) { watchedRef.current += delta; setWatched(Math.floor(watchedRef.current)); } }
          lastTimeRef.current = current;
          if (length > 0 && Date.now() - lastSyncRef.current >= 10000) {
            lastSyncRef.current = Date.now();
            void recordCourseWatch(course.id, Math.floor(watchedRef.current), length).then((result) => { if (!disposed) { watchedRef.current = result.watchedSeconds; setWatched(result.watchedSeconds); setProgress(result.progress); setDuration(result.durationSeconds); } }).catch(() => undefined);
          }
        }, 1000);
      }, onStateChange: () => { lastTimeRef.current = null; } } });
    });
    return () => { disposed = true; if (poll) clearInterval(poll); playerRef.current?.destroy(); playerRef.current = null; };
  }, [course.id, course.videoUrl]);
  const percent = duration ? Math.min(100, progress || Math.floor((watched / duration) * 100)) : progress;
  return <div className="stack"><div className="video-frame"><div ref={mountRef} /></div><div className="progress" aria-label={`${percent}% complete`}><span style={{ width: `${percent}%` }} /></div><small className="muted">{percent}% complete · {formatTime(watched)} watched{duration ? ` of ${formatTime(duration)}` : ""}</small></div>;
}
