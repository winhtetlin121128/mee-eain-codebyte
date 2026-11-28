"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export function AuthCallback() {
  const router = useRouter();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    let active = true;
    async function finishSignIn() {
      try {
        const { data: session, error: sessionError } = await authClient.getSession();
        if (sessionError || !session?.user) throw new Error(sessionError?.message || "Neon did not establish a session for this Google account.");
        const { data, error: tokenError } = await authClient.token();
        if (tokenError || !data?.token) throw new Error(tokenError?.message || "Neon established the session but did not issue an app token.");
        const response = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token: data.token }),
        });
        const result = await response.json() as { redirectTo?: string; error?: string };
        if (!response.ok || !result.redirectTo) throw new Error(result.error ?? "Could not finish signing in.");
        if (active) router.replace(result.redirectTo);
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Could not finish signing in.");
      }
    }
    if (!started.current) {
      started.current = true;
      void finishSignIn();
    }
    return () => { active = false; };
  }, [router]);

  return <main className="container"><section className="form panel" aria-live="polite">
    <h1>{error ? "SIGN-IN NEEDS ATTENTION" : "CONNECTING YOUR ACCOUNT"}</h1>
    <p className={error ? "auth-error" : "muted"}>{error || "Please wait while we finish signing you in."}</p>
    {error && <a className="button button-primary" href="/login">Back to login</a>}
  </section></main>;
}
