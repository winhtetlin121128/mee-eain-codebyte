"use client";

import { authClient } from "@/lib/auth/client";

type AppSessionResponse = { redirectTo?: string; error?: string };

export async function completeAppSession() {
  const { data: session, error: sessionError } = await authClient.getSession();
  if (sessionError || !session?.user) {
    throw new Error(sessionError?.message || "Your account was created. Verify your email if prompted, then sign in.");
  }

  const response = await fetch("/api/auth/session", {
    method: "POST",
  });
  const body = await response.text();
  let result: AppSessionResponse = {};
  try { result = body ? JSON.parse(body) as AppSessionResponse : {}; }
  catch { throw new Error(`App session handoff returned invalid JSON (HTTP ${response.status}).`); }
  if (!response.ok || !result.redirectTo) throw new Error(result.error || "Could not finish signing in.");
  return result.redirectTo;
}
