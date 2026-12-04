"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/logo";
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

  return (
    <main className="login-page">
      <section className="login-card callback-card" aria-live="polite" aria-busy={!error}>
        <div className="login-card-content">
          <div className="login-brand-row">
            <Logo />
            <span className="login-verified" aria-label="Secure sign-in">✓</span>
          </div>
          {error ? (
            <>
              <p className="callback-kicker callback-kicker-error">SIGN-IN NEEDS ATTENTION</p>
              <h1>We couldn’t finish signing you in.</h1>
              <p className="callback-message callback-error">{error}</p>
              <Link className="button login-submit callback-back" href="/login">Back to login</Link>
            </>
          ) : (
            <>
              <div className="callback-loader" aria-hidden="true"><span className="callback-spinner" /></div>
              <p className="callback-kicker">ACCOUNT LINK</p>
              <h1>CONNECTING YOUR ACCOUNT</h1>
              <p className="callback-message">Please wait while we finish signing you in.</p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
