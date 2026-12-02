"use client";

import { useActionState, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { claimDailyStreak, type StreakActionState } from "@/lib/actions/records";
import { Modal } from "@/components/ui/modal";

const initialState: StreakActionState = {};

export function StreakClaimPrompt({ currentDays, longestDays, claimedToday, frozen }: { currentDays: number; longestDays: number; claimedToday: boolean; frozen: boolean }) {
  const [state, action, pending] = useActionState(claimDailyStreak, initialState);
  const [open, setOpen] = useState(!claimedToday);
  const router = useRouter();
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => { if (state.claimed) { setOpen(false); router.refresh(); } }, [state.claimed, router]);
  if (claimedToday) return null;
  return <Modal open={open} title="Claim your learning streak" onClose={close}>
    <div className="stack">
      <p className="muted">Visit once a day to keep your learning streak alive. Your longest streak is saved on your profile.</p>
      <div className={`streak-card${frozen ? " is-frozen" : ""}`}><span aria-hidden="true">{frozen ? "❄️" : "🔥"}</span><strong>{currentDays} day{currentDays === 1 ? "" : "s"}</strong><small>{frozen ? "Your streak is frozen. Claim today to thaw it." : "Claim today to start or continue your streak."}</small><small>Personal record: {longestDays} day{longestDays === 1 ? "" : "s"}</small></div>
      <form action={action}><button className="button button-primary" disabled={pending}>{pending ? "Claiming…" : "Claim today’s streak"}</button></form>
      {state.message && !state.claimed && <p role="alert" className="course-error">{state.message}</p>}
    </div>
  </Modal>;
}
