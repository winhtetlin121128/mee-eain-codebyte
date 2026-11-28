import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateAppUser } from "@/lib/auth/app-user";
import { setSessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";
const input = z.object({ token: z.string().min(1) });

export async function POST(request: Request) {
  try {
    const { token } = input.parse(await request.json());
    const user = await getOrCreateAppUser(token);
    await setSessionToken(token);
    const redirectTo = user.role === "user" ? user.quizCompleted ? "/app" : "/app/quiz" : `/${user.role}`;
    return NextResponse.json({ redirectTo });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not finish signing in." }, { status: 401 });
  }
}
