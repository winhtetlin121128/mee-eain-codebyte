"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type Message = { id: string; senderId: string; body: string; createdAt: string };

export function ChatThread({ id, userId, openingMessage, initial }: { id: string; userId: string; openingMessage: string; initial: Message[] }) {
  const [messages, setMessages] = useState(initial);
  const [body, setBody] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function poll() {
      const last = messages[messages.length - 1]?.createdAt;
      const response = await fetch(`/api/chat/${id}${last ? `?after=${encodeURIComponent(last)}` : ""}`, { cache: "no-store" });
      if (response.ok && active) {
        const incoming = await response.json() as Message[];
        setMessages((current) => [...current, ...incoming.filter((next) => !current.some((item) => item.id === next.id))]);
      }
    }
    const timer = window.setInterval(() => void poll(), 3000);
    return () => { active = false; window.clearInterval(timer); };
  }, [id, messages]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch(`/api/chat/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body }),
    });
    if (response.ok) {
      const message = await response.json() as Message;
      setMessages((current) => [...current, message]);
      setBody("");
    }
  }

  return <section className="stack chat-thread">
      <header className="chat-thread-header"><p className="eyebrow">Lantern message</p><blockquote className="panel chat-opening">{openingMessage}</blockquote></header>
    <div className="panel chat-transcript" role="log" aria-live="polite" aria-label="Conversation messages">
      {messages.map((message) => <article key={message.id} className={`message${message.senderId === userId ? " own" : ""}`}>
        <p>{message.body}</p>
        <small>{new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</small>
      </article>)}
      <div ref={bottom} />
    </div>
    <form className="chat-compose" onSubmit={send}>
      <label><span className="label">Your message</span><input className="input" value={body} onChange={(event) => setBody(event.target.value)} maxLength={1000} placeholder="Write a message…" required /></label>
      <button className="button button-primary" type="submit" disabled={!body.trim()}>Send</button>
    </form>
  </section>;
}
