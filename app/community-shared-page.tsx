import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { communityAnswers, communityQuestions, users } from "@/db/schema";
import { CommunityBoard } from "@/components/community-board";
import { getSession } from "@/lib/session";
export async function CommunitySharedPage({ coursesHref }: { coursesHref: string }) {
  const db = getDb();
  const [questions, answers, people, session] = await Promise.all([db.select().from(communityQuestions).orderBy(desc(communityQuestions.createdAt)), db.select().from(communityAnswers).orderBy(desc(communityAnswers.createdAt)), db.select({ id: users.id, name: users.name, role: users.role }).from(users), getSession()]);
  return <CommunityBoard questions={questions} answers={answers} people={people} currentUserId={session?.user.id ?? null} coursesHref={coursesHref} />;
}
