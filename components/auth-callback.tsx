"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { completeAppSession } from "@/lib/auth/complete-client-session";

export function AuthCallback() {
  const router = useRouter();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    let active = true;
    async function finishSignIn() {
      try {
        const redirectTo = await completeAppSession();
        if (active) router.replace(redirectTo);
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
