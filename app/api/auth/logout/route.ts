import { NextResponse } from "next/server";
import { clearSession } from "@/lib/session";
import { auth } from "@/lib/auth/server";
export async function POST() { try { await auth.signOut(); } catch { /* Also clear the app session if Neon Auth has no browser session. */ } await clearSession(); return NextResponse.redirect(new URL("/", process.env.APP_URL ?? "http://localhost:3000")); }
