import { and, asc, desc, eq, gte } from "drizzle-orm";
import { getDb } from "@/db";
import { communityAnswers, communityQuestions, posts, users } from "@/db/schema";
import { CommunityBoard } from "@/components/community-board";
import { getSession } from "@/lib/session";
export async function CommunitySharedPage({ coursesHref, leaderboardHref = "/app/dashboard/ranking", profileHref = "/app/dashboard/profile", achievementsHref = "/app/dashboard/achievements" }: { coursesHref: string; leaderboardHref?: string; profileHref?: string; achievementsHref?: string }) {
  const db = getDb();
  const now = new Date();
  const [questions, answers, people, events, session] = await Promise.all([db.select().from(communityQuestions).orderBy(desc(communityQuestions.createdAt)), db.select().from(communityAnswers).orderBy(desc(communityAnswers.createdAt)), db.select({ id: users.id, name: users.name, role: users.role }).from(users), db.select({ id: posts.id, title: posts.title, category: posts.category, location: posts.location, startsAt: posts.startsAt }).from(posts).where(and(eq(posts.isPublished, true), gte(posts.startsAt, now))).orderBy(asc(posts.startsAt)).limit(3), getSession()]);
  return <CommunityBoard questions={questions} answers={answers} people={people} currentUserId={session?.user.id ?? null} coursesHref={coursesHref} leaderboardHref={leaderboardHref} profileHref={profileHref} achievementsHref={achievementsHref} upcomingEvents={events} />;
}
