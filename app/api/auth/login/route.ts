import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { signInEmail } from "@/lib/neon-auth";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { setSessionToken } from "@/lib/session";
import { getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";
const input = z.object({ email: z.email(), password: z.string().min(1) });
function loginError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unable to sign in.";
  const upstream = message.match(/^Neon Auth (\d+):\s*([\s\S]*)$/);
  if (!upstream) return { status: 400, message };
  const upstreamStatus = Number(upstream[1]);
  let detail = upstream[2] ?? "Unable to sign in.";
  try {
    const payload: unknown = JSON.parse(detail);
    if (payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string") detail = payload.message;
  } catch { /* Keep the upstream response text when it is not JSON. */ }
  return { status: upstreamStatus >= 400 && upstreamStatus < 500 ? upstreamStatus : 502, message: detail };
}
export async function POST(request: Request) {
  try { getEnv(); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Authentication is not configured." }, { status: 503 }); }
  try {
    const data = input.parse(await request.json());
    const auth = await signInEmail(data.email, data.password);
    const user = (await getDb().select().from(users).where(eq(users.email, data.email)).limit(1))[0];
    if (!user) return NextResponse.json({ error: "Account not registered" }, { status: 403 });
    await setSessionToken(auth.token);
    const redirectTo = user.role === "user" ? user.quizCompleted ? "/app" : "/app/quiz" : `/${user.role}`;
    return NextResponse.json({ redirectTo });
  } catch (error) {
    const result = loginError(error);
    return NextResponse.json({ error: result.message }, { status: result.status });
  }
}
