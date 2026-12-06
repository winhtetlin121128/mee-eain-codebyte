"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { receiveBottle, sendLantern } from "@/lib/actions/user";
import { LanternGlyph } from "@/components/lantern-glyph";

type LanternMessage = { id: string; body: string };

export function BottleBoard({ bottles }: { bottles: LanternMessage[] }) {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [launching, setLaunching] = useState("");
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = text.trim();
    if (!note || sending) return;
    setSending(true);
    setMessage("");
    setLaunching(note);
    try {
      const status = await sendLantern(note);
      setMessage(status === "delivered" ? "Your lantern is on its way to someone who needs a little light." : "Your lantern is rising into the night sky.");
      setText("");
      window.setTimeout(() => setLaunching(""), 4200);
      router.refresh();
    } catch (error) {
      setLaunching("");
      setMessage(error instanceof Error ? error.message : "Your lantern could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  }

  async function reply(id: string) {
    const conversationId = await receiveBottle(id, "accept");
    if (conversationId) router.push(`/app/dashboard/chat/${conversationId}`);
  }

  async function passAlong(id: string) {
    await receiveBottle(id, "release");
    router.refresh();
  }

  return <div className="lantern-page">
    <section className="lantern-compose panel">
      <div className="lantern-sky" aria-label="Lanterns floating through a quiet night sky">
        <div className="lantern-sky-stars" aria-hidden="true" />
        <div className="lantern-pixel-city" aria-hidden="true" />
        <div className="distant-lantern distant-lantern-one" aria-hidden="true"><LanternGlyph /></div>
        <div className="distant-lantern distant-lantern-two" aria-hidden="true"><LanternGlyph /></div>
        <div className="distant-lantern distant-lantern-three" aria-hidden="true"><LanternGlyph /></div>
        <div className="lantern-sky-copy"><span className="eyebrow">A little light, sent with care</span><strong>Let kind words find their way.</strong><span>Write a note for someone in the Mee-Eain community.</span></div>
        {launching && <div className="message-lantern-launch" aria-live="polite"><span className="message-lantern-art"><LanternGlyph /></span><span className="message-lantern-note">{launching}</span></div>}
      </div>
      <form className="lantern-form" onSubmit={submit}>
        <label className="lantern-label" htmlFor="lantern-message">Write a heartfelt message <span>up to 500 characters</span></label>
        <textarea id="lantern-message" className="textarea lantern-textarea" maxLength={500} value={text} onChange={(event) => setText(event.target.value)} placeholder="A kind word can make someone's night brighter…" required />
        <div className="lantern-form-footer"><span className="muted">{text.length} / 500</span><button className="button button-primary lantern-send-button" disabled={sending || !text.trim()}>{sending ? "Lighting your lantern…" : "Send lantern ✦"}</button></div>
        <p aria-live="polite" className="lantern-status">{message || "Your note will travel anonymously to another learner."}</p>
      </form>
    </section>

    <section className="lantern-inbox stack" aria-labelledby="lantern-inbox-title">
      <div className="lantern-inbox-heading"><div><p className="eyebrow">Notes from the night sky</p><h2 id="lantern-inbox-title" className="page-title">Lanterns received <span>{bottles.length}</span></h2></div><span className="lantern-inbox-flame" aria-hidden="true">✦</span></div>
      {bottles.length ? bottles.map((lantern) => <article className="lantern-inbox-card" key={lantern.id}>
        <span className="lantern-inbox-icon"><LanternGlyph /></span><div className="lantern-inbox-copy"><span className="eyebrow">A note from a fellow learner</span><p>{lantern.body}</p></div>
        <div className="lantern-inbox-actions"><button className="button button-primary" onClick={() => void reply(lantern.id)}>Reply</button><button className="button button-ghost" onClick={() => void passAlong(lantern.id)}>Send it onward</button></div>
      </article>) : <div className="lantern-empty"><span aria-hidden="true">✧</span><p>No lanterns have found you yet.</p><small>Leave a little light in the sky. Someone’s kind words may find their way back.</small></div>}
    </section>
  </div>;
}
