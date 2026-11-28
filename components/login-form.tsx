"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { completeAppSession } from "@/lib/auth/complete-client-session";

export function LoginForm() {
  const router = useRouter(); const [error, setError] = useState(""); const [loading, setLoading] = useState(false); const [googleLoading, setGoogleLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); setLoading(true); const data = new FormData(event.currentTarget); try { const { error: signInError } = await authClient.signIn.email({ email: String(data.get("email") ?? "").trim(), password: String(data.get("password") ?? "") }); if (signInError) throw new Error(signInError.message || "Sign in failed."); router.push(await completeAppSession()); } catch (caught) { setError(caught instanceof Error ? caught.message : "Sign in failed"); } finally { setLoading(false); } }
  async function signInWithGoogle() { setError(""); setGoogleLoading(true); try { const { error: authError } = await authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}/login/callback` }); if (authError) throw new Error(authError.message || "Google sign-in failed."); } catch (caught) { setError(caught instanceof Error ? caught.message : "Google sign-in failed."); setGoogleLoading(false); } }
  return <section className="form panel"><Link className="logo" href="/">Mee-Eain<span className="cursor">_</span></Link><h1>WELCOME BACK</h1><p className="muted">Sign in to continue your learning journey.</p><form className="stack" onSubmit={submit}><label><span className="label">Email</span><input className="input" name="email" type="email" autoComplete="email" required /></label><label><span className="label">Password</span><input className="input" name="password" type="password" autoComplete="current-password" required /></label>{error && <p role="alert" style={{ color: "var(--danger)" }}>{error}</p>}<button className="button button-primary" disabled={loading || googleLoading}>{loading ? "Connecting…" : "Login"}</button></form><div className="auth-divider"><span>OR</span></div><button className="button auth-google" type="button" disabled={loading || googleLoading} onClick={signInWithGoogle}>{googleLoading ? "Connecting to Google…" : "Continue with Google"}</button><p className="muted auth-switch">New to Mee-Eain? <Link href="/register">Create an account</Link></p></section>;
}
