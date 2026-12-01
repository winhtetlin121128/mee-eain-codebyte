import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { communityAnswers, communityQuestions, users } from "@/db/schema";
import { CommunityBoard } from "@/components/community-board";
export async function CommunitySharedPage() {
  const db = getDb();
  const [questions, answers, people] = await Promise.all([db.select().from(communityQuestions).orderBy(desc(communityQuestions.createdAt)), db.select().from(communityAnswers).orderBy(desc(communityAnswers.createdAt)), db.select({ id: users.id, name: users.name, role: users.role }).from(users)]);
  return <CommunityBoard questions={questions} answers={answers} people={people} />;
}
