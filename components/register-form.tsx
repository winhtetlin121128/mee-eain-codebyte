"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { authClient } from "@/lib/auth/client";
import { completeAppSession } from "@/lib/auth/complete-client-session";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: String(form.get("name") ?? "").trim(),
        email: String(form.get("email") ?? "").trim(),
        password: String(form.get("password") ?? ""),
      });
      if (signUpError) throw new Error(signUpError.message || "Could not create your account.");
      router.push(await completeAppSession());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create your account.");
    } finally {
      setLoading(false);
    }
  }

  async function signUpWithGoogle() {
    setError("");
    setGoogleLoading(true);
    try {
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/login/callback`,
      });
      if (authError) throw new Error(authError.message || "Google sign-up failed.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Google sign-up failed.");
      setGoogleLoading(false);
    }
  }

  return (
    <section className="login-card register-card" aria-labelledby="register-title">
      <div className="login-card-content">
        <Link className="login-close" href="/" aria-label="Back to home">×</Link>
        <div className="login-brand-row">
          <Logo />
          <span className="login-verified" aria-label="Welcome to Mee-Eain">✓</span>
        </div>
        <h1 id="register-title">JOIN MEE-EAIN</h1>
        <p className="login-subtitle">Create your account to unlock roadmaps &amp; events.</p>
        <form className="login-form" onSubmit={submit}>
          <label>
            <span className="label">Username</span>
            <input className="input" name="name" autoComplete="nickname" placeholder="Fullname" required maxLength={100} />
          </label>
          <label>
            <span className="label">Email</span>
            <input className="input" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          </label>
          <label>
            <span className="label">Password</span>
            <input className="input" name="password" type="password" autoComplete="new-password" placeholder="••••••••" required minLength={8} />
          </label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="button login-submit" disabled={loading || googleLoading}>{loading ? "Creating account…" : "Create Account"}</button>
        </form>
        <div className="login-divider"><span>OR</span></div>
        <button className="button login-google" type="button" disabled={loading || googleLoading} onClick={signUpWithGoogle}>
          <span className="login-google-mark" aria-hidden="true">G</span>
          {googleLoading ? "Connecting to Google…" : "Continue with Google"}
        </button>
        <p className="login-switch">Already have an account? <Link href="/login">Sign in</Link></p>
      </div>
    </section>
  );
}
