import "server-only";
import { getEnv } from "@/lib/env";

type AuthResult = { token: string; payload: unknown };
function findToken(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  for (const key of ["token", "accessToken", "sessionToken", "jwt"]) if (typeof record[key] === "string") return record[key] as string;
  for (const key of ["session", "data", "user"]) { const found = findToken(record[key]); if (found) return found; }
  return null;
}
async function authRequest(path: string, body: Record<string, string>): Promise<AuthResult> {
  const env = getEnv();
  const response = await fetch(`${env.NEON_AUTH_URL.replace(/\/$/, "")}/${path}`, { method: "POST", headers: { "content-type": "application/json", origin: env.APP_URL }, body: JSON.stringify(body), cache: "no-store" });
  const text = await response.text();
  if (!response.ok) throw new Error(`Neon Auth ${response.status}: ${text}`);
  let payload: unknown;
  try { payload = JSON.parse(text) as unknown; } catch { payload = {}; }
  const setCookies = response.headers.getSetCookie?.() ?? [response.headers.get("set-cookie") ?? ""];
  const remoteCookie = setCookies.map((value) => value.split(";", 1)[0]).find((value) => /(?:^|=)(__Secure-)?(?:better-auth|neon-auth)\.session_token=/.test(value));
  const token = response.headers.get("set-auth-jwt") ?? remoteCookie ?? findToken(payload);
  if (!token) throw new Error("Neon Auth did not return a session token.");
  return { token, payload };
}
export function signInEmail(email: string, password: string) { return authRequest("sign-in/email", { email, password }); }
export function signUpEmail(name: string, email: string, password: string) { return authRequest("sign-up/email", { name, email, password }); }
