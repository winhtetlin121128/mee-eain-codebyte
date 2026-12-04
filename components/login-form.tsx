"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { authClient } from "@/lib/auth/client";
import { completeAppSession } from "@/lib/auth/complete-client-session";

export function LoginForm() {
  const router = useRouter(); const [error, setError] = useState(""); const [loading, setLoading] = useState(false); const [googleLoading, setGoogleLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); setLoading(true); const data = new FormData(event.currentTarget); try { const { error: signInError } = await authClient.signIn.email({ email: String(data.get("email") ?? "").trim(), password: String(data.get("password") ?? "") }); if (signInError) throw new Error(signInError.message || "Sign in failed."); router.push(await completeAppSession()); } catch (caught) { setError(caught instanceof Error ? caught.message : "Sign in failed"); } finally { setLoading(false); } }
  async function signInWithGoogle() { setError(""); setGoogleLoading(true); try { const { error: authError } = await authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}/login/callback` }); if (authError) throw new Error(authError.message || "Google sign-in failed."); } catch (caught) { setError(caught instanceof Error ? caught.message : "Google sign-in failed."); setGoogleLoading(false); } }
  return (
    <section className="login-card" aria-labelledby="login-title">
      <div className="login-card-content">
        <Link className="login-close" href="/" aria-label="Back to home">×</Link>
        <div className="login-brand-row">
          <Logo />
          <span className="login-verified" aria-label="Welcome to Mee-Eain">✓</span>
        </div>
        <h1 id="login-title">WELCOME BACK</h1>
        <p className="login-subtitle">Sign in to continue your learning journey.</p>
        <form className="login-form" onSubmit={submit}>
          <label>
            <span className="label">Email</span>
            <input className="input" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          </label>
          <label>
            <span className="label">Password</span>
            <input className="input" name="password" type="password" autoComplete="current-password" placeholder="••••••••" required />
          </label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="button login-submit" disabled={loading || googleLoading}>{loading ? "Connecting…" : "Login"}</button>
        </form>
        <div className="login-divider"><span>OR</span></div>
        <button className="button login-google" type="button" disabled={loading || googleLoading} onClick={signInWithGoogle}>
          <span className="login-google-mark" aria-hidden="true">G</span>
          {googleLoading ? "Connecting to Google…" : "Continue with Google"}
        </button>
        <p className="login-switch">New to Mee-Eain? <Link href="/register">Create an account</Link></p>
      </div>
    </section>
  );
}
