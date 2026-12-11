"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getPendingLanternNotifications, markLanternNotificationSeen, receiveBottle } from "@/lib/actions/user";
import { Modal } from "@/components/ui/modal";
import { LanternGlyph } from "@/components/lantern-glyph";

type LanternNotification = { id: string; body: string };

export function LanternNotificationPrompt({ claimedToday }: { claimedToday: boolean }) {
  const [queue, setQueue] = useState<LanternNotification[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const router = useRouter();
  const current = queue[0];

  const load = useCallback(async () => {
    if (started.current) return;
    started.current = true;
    try { setQueue(await getPendingLanternNotifications()); }
    catch { setQueue([]); }
    finally { setLoaded(true); }
  }, []);

  useEffect(() => {
    function onClaimed() { void load(); }
    window.addEventListener("daily-streak-claimed", onClaimed);
    if (claimedToday) void load();
    return () => window.removeEventListener("daily-streak-claimed", onClaimed);
  }, [claimedToday, load]);

  const dismiss = useCallback(async () => {
    if (!current || busy) return;
    setBusy(true);
    try {
      await markLanternNotificationSeen(current.id);
      setQueue((items) => items.slice(1));
    } finally { setBusy(false); }
  }, [busy, current]);

  async function reply() {
    if (!current || busy) return;
    setBusy(true);
    try {
      const conversationId = await receiveBottle(current.id, "accept");
      setQueue((items) => items.slice(1));
      if (conversationId) router.push(`/app/dashboard/chat/${conversationId}`);
    } finally { setBusy(false); }
  }

  async function passAlong() {
    if (!current || busy) return;
    setBusy(true);
    try {
      await receiveBottle(current.id, "release");
      setQueue((items) => items.slice(1));
      router.refresh();
    } finally { setBusy(false); }
  }

  if (!loaded || !current) return null;
  return <Modal open title="A lantern found its way to you" onClose={() => void dismiss()} className="lantern-notification-modal" backdropClassName="lantern-modal-backdrop">
    <div className="lantern-notification-art" aria-hidden="true"><span><LanternGlyph /></span><i>✦</i><i>✧</i><i>·</i></div>
    <div className="lantern-notification-message"><span className="eyebrow">A note from the Mee-Eain community</span><blockquote>{current.body}</blockquote><p>Someone sent a little light your way.</p></div>
    <div className="lantern-notification-actions"><button className="button button-primary" disabled={busy} onClick={() => void reply()}>Reply to them</button><button className="button button-ghost" disabled={busy} onClick={() => void passAlong()}>Send it onward</button><button className="lantern-notification-later" disabled={busy} onClick={() => void dismiss()}>Keep this note for later</button></div>
  </Modal>;
}
