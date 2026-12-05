"use client";

import { authClient } from "@/lib/auth/client";

type AppSessionResponse = { redirectTo?: string; error?: string };

let pendingSessionHandoff: Promise<string> | null = null;

async function createAppSession() {
  // On OAuth callbacks Neon puts a one-time verifier in the URL. The browser
  // SDK exchanges it for a session cookie; the server handoff below depends on
  // that cookie being established first.
  const { data: neonSession, error: neonSessionError } = await authClient.getSession();
  if (neonSessionError || !neonSession?.user) {
    throw new Error(neonSessionError?.message || "No active Neon Auth session was found. Please try signing in again.");
  }

  let response: Response;
  try {
    response = await fetch("/api/auth/session", {
      method: "POST",
      signal: AbortSignal.timeout(12000),
    });
  } catch (caught) {
    if (caught instanceof DOMException && caught.name === "TimeoutError") {
      throw new Error("Signing in is taking longer than expected. Please return to login and try again.");
    }
    throw caught;
  }
  const body = await response.text();
  let result: AppSessionResponse = {};
  try { result = body ? JSON.parse(body) as AppSessionResponse : {}; }
  catch { throw new Error(`App session handoff returned invalid JSON (HTTP ${response.status}).`); }
  if (!response.ok || !result.redirectTo) throw new Error(result.error || "Could not finish signing in.");
  return result.redirectTo;
}

export function completeAppSession() {
  if (!pendingSessionHandoff) {
    pendingSessionHandoff = createAppSession().finally(() => {
      pendingSessionHandoff = null;
    });
  }
  return pendingSessionHandoff;
}
