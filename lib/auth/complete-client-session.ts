"use client";

import { authClient } from "@/lib/auth/client";

type AppSessionResponse = { redirectTo?: string; error?: string };

export async function completeAppSession() {
  const { data: session, error: sessionError } = await authClient.getSession();
  if (sessionError || !session?.user) {
    throw new Error(sessionError?.message || "Your account was created. Verify your email if prompted, then sign in.");
  }

  const { data, error: tokenError } = await authClient.token();
  if (tokenError || !data?.token) throw new Error(tokenError?.message || "Neon did not issue an app token.");

  const response = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token: data.token }),
  });
  const result = await response.json() as AppSessionResponse;
  if (!response.ok || !result.redirectTo) throw new Error(result.error || "Could not finish signing in.");
  return result.redirectTo;
}
