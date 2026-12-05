"use client";

import { useActionState, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { claimDailyStreak, syncStreakTimeZone, type StreakActionState } from "@/lib/actions/records";
import { Modal } from "@/components/ui/modal";

const initialState: StreakActionState = {};
type StreakView = { currentDays: number; longestDays: number; claimedToday: boolean; frozen: boolean; timeZone: string };

function localDay(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function StreakClaimPrompt({ currentDays, longestDays, claimedToday, frozen, timeZone }: StreakView) {
  const [state, action, pending] = useActionState(claimDailyStreak, initialState);
  const [streak, setStreak] = useState<StreakView>({ currentDays, longestDays, claimedToday, frozen, timeZone });
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const router = useRouter();
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    let active = true;
    const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || timeZone || "UTC";
    let today = localDay(localTimeZone);
    const refreshForLocalDay = async () => {
      try {
        const next = await syncStreakTimeZone(localTimeZone);
        if (!active) return;
        setStreak(next);
        setSyncMessage("");
        setReady(true);
        setOpen(!next.claimedToday);
        if (next.claimedToday) window.dispatchEvent(new Event("daily-streak-claimed"));
      } catch (error) {
        if (!active) return;
        setStreak({ currentDays, longestDays, claimedToday, frozen, timeZone });
        setSyncMessage(error instanceof Error ? error.message : "Could not check your local streak.");
        setReady(true);
        setOpen(!claimedToday);
      }
    };
    void refreshForLocalDay();
    const timer = window.setInterval(() => {
      const nextDay = localDay(localTimeZone);
      if (nextDay !== today) { today = nextDay; void refreshForLocalDay(); }
    }, 15000);
    return () => { active = false; window.clearInterval(timer); };
  }, [currentDays, longestDays, claimedToday, frozen, timeZone]);
  useEffect(() => {
    if (state.claimed) {
      setStreak((value) => ({ ...value, currentDays: state.currentDays ?? value.currentDays, longestDays: state.longestDays ?? value.longestDays, claimedToday: true, frozen: false }));
      setOpen(false);
      window.dispatchEvent(new Event("daily-streak-claimed"));
      router.refresh();
    }
  }, [state.claimed, state.currentDays, state.longestDays, router]);
  if (!ready) return null;
  return <Modal open={open} title="Claim your learning streak" onClose={close}>
    <div className="stack">
      <p className="muted">Visit once a day to keep your learning streak alive. Your longest streak is saved on your profile.</p>
      <div className={`streak-card${streak.frozen ? " is-frozen" : ""}`}><span aria-hidden="true">{streak.frozen ? "❄️" : "🔥"}</span><strong>{streak.currentDays} day{streak.currentDays === 1 ? "" : "s"}</strong><small>{streak.frozen ? "Your streak is frozen. Claim today to thaw it." : "Claim today to start or continue your streak."}</small><small>Personal record: {streak.longestDays} day{streak.longestDays === 1 ? "" : "s"}</small></div>
      <form action={action}><input type="hidden" name="timeZone" value={streak.timeZone} /><button className="button button-primary" disabled={pending}>{pending ? "Claiming…" : "Claim today’s streak"}</button></form>
      {state.message && !state.claimed && <p role="alert" className="course-error">{state.message}</p>}
      {syncMessage && <p role="status" className="muted">{syncMessage}</p>}
    </div>
  </Modal>;
}
