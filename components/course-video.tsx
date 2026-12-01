"use client";
import { useEffect, useRef, useState } from "react";
import { recordCourseWatch } from "@/lib/actions/user";

export type VideoCourse = { id: string; videoUrl: string | null; videoDurationSeconds: number | null; lessonsCount: number; lessonChapters: Array<{ title: string; startSeconds: number }> };
type ProgressUpdate = { watchedSeconds: number; progress: number; completedParts: number[]; xpAwarded: number; durationSeconds: number; xpEarned: number };
type Player = { getCurrentTime: () => number; getDuration: () => number; getPlayerState: () => number; seekTo: (seconds: number, allowSeekAhead: boolean) => void; destroy: () => void };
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
function formatTime(seconds: number) { const safe = Math.max(0, Math.floor(seconds)); const hours = Math.floor(safe / 3600); const minutes = Math.floor((safe % 3600) / 60); return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}` : `${minutes}:${String(safe % 60).padStart(2, "0")}`; }

export function CourseVideo({ course, initialWatched, initialProgress, initialCompletedParts, initialXpAwarded, initialPositionSeconds, onProgress }: {
  course: VideoCourse;
  initialWatched: number;
  initialProgress: number;
  initialCompletedParts: number[];
  initialXpAwarded: number;
  initialPositionSeconds: number;
  onProgress?: (result: ProgressUpdate) => void;
}) {
  const mountRef = useRef<HTMLDivElement>(null); const playerRef = useRef<Player | null>(null); const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;
  const [watched, setWatched] = useState(initialWatched); const [progress, setProgress] = useState(initialProgress); const [duration, setDuration] = useState(course.videoDurationSeconds ?? 0);
  const [completedParts, setCompletedParts] = useState(initialCompletedParts); const [xpAwarded, setXpAwarded] = useState(initialXpAwarded); const [lastXpEarned, setLastXpEarned] = useState(0);
  useEffect(() => {
    const id = course.videoUrl ? videoId(course.videoUrl) : null; if (!mountRef.current || !id) return;
    let poll: ReturnType<typeof setInterval> | undefined; let disposed = false; let lastSync = 0;
    const sync = (position: number, length: number) => {
      if (length < 1) return;
      void recordCourseWatch(course.id, Math.max(0, Math.floor(position)), length).then((result) => {
        if (disposed) return;
        setWatched(result.watchedSeconds); setProgress(result.progress); setDuration(result.durationSeconds);
        setCompletedParts(result.completedParts); setXpAwarded(result.xpAwarded); setLastXpEarned(result.xpEarned);
        onProgressRef.current?.(result);
      }).catch(() => undefined);
    };
    void youtubeApi().then((YT) => {
      if (disposed || !mountRef.current) return;
      playerRef.current = new YT.Player(mountRef.current, { videoId: id, playerVars: { rel: 0, modestbranding: 1 }, events: { onReady: () => {
        const player = playerRef.current; if (!player) return;
        const length = Math.floor(player.getDuration());
        if (length > 0) { if (initialPositionSeconds > 0) player.seekTo(initialPositionSeconds, true); sync(initialPositionSeconds, length); lastSync = Date.now(); setDuration(length); }
        poll = setInterval(() => {
          const activePlayer = playerRef.current; if (!activePlayer || activePlayer.getPlayerState() !== 1) return;
          const current = activePlayer.getCurrentTime(); const actualDuration = Math.floor(activePlayer.getDuration());
          if (actualDuration > 0) setDuration((currentDuration) => currentDuration === actualDuration ? currentDuration : actualDuration);
          if (actualDuration > 0 && Date.now() - lastSync >= 10000) { lastSync = Date.now(); sync(current, actualDuration); }
        }, 1000);
      } } });
    });
    return () => { disposed = true; if (poll) clearInterval(poll); playerRef.current?.destroy(); playerRef.current = null; };
  }, [course.id, course.videoUrl, initialPositionSeconds]);
  const lessonCount = Math.max(1, course.lessonChapters.length || course.lessonsCount); const lessonLength = duration / lessonCount;
  const percent = duration ? Math.min(100, progress || Math.floor((watched / duration) * 100)) : progress;
  return <div className="stack"><div className="video-frame"><div ref={mountRef} /></div><div className="progress" aria-label={`${percent}% complete`}><span style={{ width: `${percent}%` }} /></div><small className="muted">{percent}% complete · {formatTime(watched)} watched{duration ? ` of ${formatTime(duration)}` : ""} · {xpAwarded}/100 XP</small>
    {lastXpEarned > 0 && <p className="course-xp-notice" aria-live="polite">+{lastXpEarned} XP earned for finishing a lesson part!</p>}
    <section className="lesson-parts" aria-label="Course lesson parts"><div className="row lesson-parts-heading"><h2 className="card-title">Lessons</h2><span className="muted">{completedParts.length} of {lessonCount} finished</span></div>
      <ol className="lesson-parts-list">{Array.from({ length: lessonCount }, (_, index) => {
        const chapter = course.lessonChapters[index]; const start = chapter?.startSeconds ?? Math.floor(index * lessonLength); const end = course.lessonChapters.length ? course.lessonChapters[index + 1]?.startSeconds ?? duration : Math.floor((index + 1) * lessonLength); const finished = completedParts.includes(index + 1);
        return <li className={`lesson-part${finished ? " is-finished" : ""}`} key={index}><button type="button" className="lesson-part-button" onClick={() => playerRef.current?.seekTo(start, true)}><span className="lesson-part-number">{String(index + 1).padStart(2, "0")}</span><span className="lesson-part-copy"><strong>{chapter?.title ?? `Part ${index + 1}`}</strong><small>{duration ? `${formatTime(start)} – ${formatTime(end)}` : chapter ? formatTime(start) : "Video section"}</small></span></button>{finished && <span className="lesson-part-finished">↗ Finished</span>}</li>;
      })}</ol>
    </section>
  </div>;
}
