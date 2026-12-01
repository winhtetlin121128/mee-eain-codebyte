import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { bottles, conversations, messages } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { ChatThread } from "@/components/chat-thread";
export const dynamic = "force-dynamic";
export default async function VolunteerConversationPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const user = await requireRole("volunteer"); const db = getDb(); const conversation = (await db.select().from(conversations).where(eq(conversations.id, id)).limit(1))[0]; if (!conversation || (conversation.userAId !== user.id && conversation.userBId !== user.id)) notFound(); const bottle = (await db.select().from(bottles).where(eq(bottles.id, conversation.bottleId)).limit(1))[0]; const history = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt); return <ChatThread id={id} userId={user.id} openingMessage={bottle?.body ?? ""} initial={history.map((message) => ({ id: message.id, senderId: message.senderId, body: message.body, createdAt: message.createdAt.toISOString() }))} />; }
