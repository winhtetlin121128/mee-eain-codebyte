import { NextResponse } from "next/server";
import { z } from "zod";
import { signUpEmail } from "@/lib/neon-auth";
import { getOrCreateAppUser } from "@/lib/auth/app-user";
import { setSessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";
const input = z.object({ name: z.string().trim().min(1).max(100), email: z.email(), password: z.string().min(8).max(128) });

export async function POST(request: Request) {
  try {
    const data = input.parse(await request.json());
    const auth = await signUpEmail(data.name, data.email, data.password);
    const user = await getOrCreateAppUser(auth.token);
    await setSessionToken(auth.token);
    return NextResponse.json({ redirectTo: user.quizCompleted ? "/app" : "/app/quiz" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create account.";
    const statusMatch = message.match(/^Neon Auth (\d+):/);
    const status = statusMatch ? Number(statusMatch[1]) : 400;
    return NextResponse.json({ error: message.replace(/^Neon Auth \d+:\s*/, "") }, { status: status >= 400 && status < 500 ? status : statusMatch ? 502 : 400 });
  }
}
