"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

type AuthResponse = { redirectTo?: string; error?: string };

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
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), email: form.get("email"), password: form.get("password") }),
      });
      const result = await response.json() as AuthResponse;
      if (!response.ok || !result.redirectTo) throw new Error(result.error ?? "Could not create your account.");
      router.push(result.redirectTo);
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

  return <section className="form panel">
    <Link className="logo" href="/">Mee-Eain<span className="cursor">_</span></Link>
    <h1>CREATE ACCOUNT</h1>
    <p className="muted">Start your learning journey.</p>
    <form className="stack" onSubmit={submit}>
      <label><span className="label">Name</span><input className="input" name="name" autoComplete="name" required maxLength={100} /></label>
      <label><span className="label">Email</span><input className="input" name="email" type="email" autoComplete="email" required /></label>
      <label><span className="label">Password</span><input className="input" name="password" type="password" autoComplete="new-password" required minLength={8} /></label>
      {error && <p role="alert" style={{ color: "var(--danger)" }}>{error}</p>}
      <button className="button button-primary" disabled={loading || googleLoading}>{loading ? "Creating account…" : "Create account"}</button>
    </form>
    <div className="auth-divider"><span>OR</span></div>
    <button className="button auth-google" type="button" disabled={loading || googleLoading} onClick={signUpWithGoogle}>{googleLoading ? "Connecting to Google…" : "Continue with Google"}</button>
    <p className="muted auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
  </section>;
}
