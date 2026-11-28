import { and, asc, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { conversations, messages } from "@/db/schema";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";
async function participant(id: string) { const session = await getSession(); if (!session) return null; const conversation = (await getDb().select().from(conversations).where(eq(conversations.id, id)).limit(1))[0]; if (!conversation || (conversation.userAId !== session.user.id && conversation.userBId !== session.user.id)) return null; return session.user; }
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) { const { id } = await params; if (!await participant(id)) return Response.json({ error: "Not found" }, { status: 404 }); const after = new URL(request.url).searchParams.get("after"); const rows = await getDb().select().from(messages).where(after ? and(eq(messages.conversationId, id), gt(messages.createdAt, new Date(after))) : eq(messages.conversationId, id)).orderBy(asc(messages.createdAt)); return Response.json(rows); }
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { const { id } = await params; const user = await participant(id); if (!user) return Response.json({ error: "Not found" }, { status: 404 }); try { const { body } = z.object({ body: z.string().trim().min(1).max(1000) }).parse(await request.json()); const message = (await getDb().insert(messages).values({ conversationId: id, senderId: user.id, body }).returning())[0]; return Response.json(message); } catch { return Response.json({ error: "Message must contain 1 to 1000 characters." }, { status: 400 }); } }
