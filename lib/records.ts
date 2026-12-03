import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { communityAnswers, communityQuestions, enrollments, learningActivity, posts, userStreaks, users } from "@/db/schema";

export const records = [
  ["longest-streak", "Longest Streak", "Your most consecutive claimed learning days.", "🔥"],
  ["highest-league", "Highest League", "Rank #1 for weekly learning XP.", "🏆"],
  ["perfect-lesson", "Perfect Lessons", "Finish lesson parts by watching at least 95% of each part.", "✅"],
  ["daily-xp", "XP High Score", "Your best XP total in one day.", "⚡"],
  ["sleepwalker", "Sleepwalker", "Study after 10:00 PM Myanmar time.", "🌙"],
  ["xp-olympian", "XP Olympian", "Reach the highest all-time XP total.", "🥇"],
  ["early-riser", "Early Riser", "Study before 9:00 AM Myanmar time.", "🌅"],
  ["streak-keeper", "Streak Keeper", "Keep a claimed learning streak for 7 days.", "🗓️"],
  ["opportunity-hunter", "Opportunity Hunter", "Complete 5 internship or scholarship applications.", "🎯"],
  ["weekend-warrior", "Weekend Warrior", "Study on a Saturday or Sunday.", "🚀"],
  ["match-maker", "80%+ Match Maker", "Get an 80% or higher opportunity match.", "💯"],
  ["helpful-peer", "Helpful Peer", "Answer questions posted by other learners.", "🤝"],
  ["storyteller", "Storyteller", "Share a useful application experience with the community.", "📖"],
] as const;

export function rangoonDate(now = new Date()) {
  return localDateInTimeZone("Asia/Yangon", now);
}
export function localDateInTimeZone(timeZone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}
export function dateDifference(later: string, earlier: string) {
  return Math.round((Date.parse(`${later}T00:00:00Z`) - Date.parse(`${earlier}T00:00:00Z`)) / 86400000);
}
export function mondayStartMyanmar(now = new Date()) {
  const today = rangoonDate(now);
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const back = (weekday + 6) % 7;
  const monday = new Date(`${today}T00:00:00Z`);
  monday.setUTCDate(monday.getUTCDate() - back);
  // Yangon is UTC+06:30; timestamps are stored in UTC.
  return new Date(monday.getTime() + 17.5 * 60 * 60 * 1000);
}

export async function getStreakSnapshot(userId: string, timeZone = "Asia/Yangon") {
  const row = (await getDb().select().from(userStreaks).where(eq(userStreaks.userId, userId)).limit(1))[0];
  const today = localDateInTimeZone(timeZone);
  const gap = row?.lastClaimedOn ? dateDifference(today, row.lastClaimedOn) : null;
  const currentDays = gap !== null && gap > 3 ? 0 : row?.currentDays ?? 0;
  return { currentDays, longestDays: row?.longestDays ?? 0, claimedToday: gap === 0, frozen: gap !== null && gap >= 1 && gap <= 3, gap, timeZone };
}

export async function getRankings() {
  const db = getDb();
  const weekStart = mondayStartMyanmar();
  const people = await db.select({ id: users.id, name: users.name, role: users.role, xp: users.xp }).from(users).where(inArray(users.role, ["user", "volunteer"])).orderBy(desc(users.xp), asc(users.name));
  const weekly = await db.select({ userId: learningActivity.userId, xp: sql<number>`coalesce(sum(${learningActivity.xpEarned}), 0)::int` }).from(learningActivity).where(gte(learningActivity.createdAt, weekStart)).groupBy(learningActivity.userId);
  const weeklyMap = new Map(weekly.map((row) => [row.userId, row.xp]));
  return { weekStart, people: people.map((person) => ({ ...person, weeklyXp: weeklyMap.get(person.id) ?? 0 })).sort((a, b) => b.weeklyXp - a.weeklyXp || b.xp - a.xp || a.name.localeCompare(b.name)).slice(0, 50) };
}

export async function getPersonalRecords(userId: string, timeZone = "Asia/Yangon") {
  const db = getDb();
  const streak = await getStreakSnapshot(userId, timeZone);
  const [rankings, activity, lessonStats, helpful, stories, xpLeader, weeklyRank] = await Promise.all([
    getRankings(),
    db.execute(sql`SELECT
      coalesce(max(day_xp), 0)::int AS best_day_xp,
      coalesce(bool_or(studied_after_10pm), false) AS sleepwalker,
      coalesce(bool_or(studied_before_9am), false) AS early_riser,
      coalesce(bool_or(studied_weekend), false) AS weekend_warrior
      FROM (SELECT date_trunc('day', created_at AT TIME ZONE 'Asia/Yangon') AS study_day,
        sum(xp_earned) AS day_xp,
        bool_or(study_seconds > 0 AND extract(hour FROM created_at AT TIME ZONE 'Asia/Yangon') >= 22) AS studied_after_10pm,
        bool_or(study_seconds > 0 AND extract(hour FROM created_at AT TIME ZONE 'Asia/Yangon') < 9) AS studied_before_9am,
        bool_or(study_seconds > 0 AND extract(isodow FROM created_at AT TIME ZONE 'Asia/Yangon') IN (6,7)) AS studied_weekend
        FROM learning_activity WHERE user_id = ${userId} GROUP BY study_day) daily`),
    db.select({ completed: sql<number>`coalesce(sum(cardinality(${enrollments.completedParts})),0)::int` }).from(enrollments).where(eq(enrollments.userId, userId)),
    db.select({ count: sql<number>`count(*)::int` }).from(communityAnswers).innerJoin(communityQuestions, eq(communityAnswers.questionId, communityQuestions.id)).where(and(eq(communityAnswers.authorId, userId), sql`${communityQuestions.authorId} <> ${userId}`)),
    db.select({ count: sql<number>`count(*)::int` }).from(posts).where(and(eq(posts.authorId, userId), sql`(lower(${posts.title}) || ' ' || lower(${posts.summary}) || ' ' || lower(${posts.body})) ~ '(scholarship|application|how i applied|my experience)'`)),
    db.select({ id: users.id, xp: users.xp }).from(users).where(inArray(users.role, ["user", "volunteer"])).orderBy(desc(users.xp)).limit(1),
    Promise.resolve(null),
  ]);
  const weeklyRankIndex = rankings.people.findIndex((person) => person.id === userId);
  const row = activity.rows[0] as { best_day_xp?: number; sleepwalker?: boolean; early_riser?: boolean; weekend_warrior?: boolean } | undefined;
  const weekBest = rankings.people[0];
  const bestDayXp = Number(row?.best_day_xp ?? 0);
  const bestOverallXp = Number(xpLeader[0]?.xp ?? 0);
  const completedLessons = Number(lessonStats[0]?.completed ?? 0);
  const helpfulAnswers = Number(helpful[0]?.count ?? 0);
  const storiesCount = Number(stories[0]?.count ?? 0);
  const personalXp = rankings.people.find((person) => person.id === userId)?.xp ?? 0;
  const rank = (earned: boolean, detail: string, unavailable = false) => ({ earned, detail, unavailable });
  return {
    weeklyXp: rankings.people.find((person) => person.id === userId)?.weeklyXp ?? 0,
    weeklyRank: weeklyRankIndex < 0 ? null : weeklyRankIndex + 1,
    longestDays: streak.longestDays,
    currentDays: streak.currentDays,
    completedLessons,
    bestDayXp,
    helpfulAnswers,
    storiesCount,
    badges: [
      rank(streak.longestDays > 0, `${streak.longestDays} day personal record`),
      rank(Boolean(weekBest && weekBest.id === userId && weekBest.weeklyXp > 0), weeklyRankIndex < 0 ? "No weekly activity yet" : `Rank #${weeklyRankIndex + 1} this week · ${rankings.people.find((person) => person.id === userId)?.weeklyXp ?? 0} XP`),
      rank(completedLessons > 0, `${completedLessons} finished lesson parts`),
      rank(bestDayXp > 0, `${bestDayXp} XP in your best day`),
      rank(Boolean(row?.sleepwalker), row?.sleepwalker ? "Studied after 10:00 PM" : "Study after 10:00 PM"),
      rank(personalXp > 0 && personalXp >= bestOverallXp, `${personalXp} total XP · leaderboard record ${bestOverallXp}`),
      rank(Boolean(row?.early_riser), row?.early_riser ? "Studied before 9:00 AM" : "Study before 9:00 AM"),
      rank(streak.longestDays >= 7, `${Math.min(streak.longestDays, 7)} / 7 longest streak`),
      rank(false, "Internship and scholarship applications are not tracked yet", true),
      rank(Boolean(row?.weekend_warrior), row?.weekend_warrior ? "Studied on a weekend" : "Study on Saturday or Sunday"),
      rank(false, "Opportunity match percentages are not tracked yet", true),
      rank(helpfulAnswers > 0, `${helpfulAnswers} answers to other learners`),
      rank(storiesCount > 0, `${storiesCount} application experience posts`),
    ],
    leaderboard: rankings.people,
    weekStart: rankings.weekStart,
  };
}
