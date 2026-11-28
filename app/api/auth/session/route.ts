import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getOrCreateAppUser } from "@/lib/auth/app-user";
import { setSessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const { data, error } = await auth.getSession();
    if (error || !data?.user?.id || !data.user.email) {
      return NextResponse.json({ error: error?.message || "No active Neon Auth session was found." }, { status: 401 });
    }
    const user = await getOrCreateAppUser({ id: data.user.id, email: data.user.email, name: data.user.name });
    await setSessionToken(user.id);
    const redirectTo = user.role === "user" ? user.quizCompleted ? "/app" : "/app/quiz" : `/${user.role}`;
    return NextResponse.json({ redirectTo });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not finish signing in." }, { status: 401 });
  }
}
