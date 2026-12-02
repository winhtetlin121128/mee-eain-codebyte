"use server";

import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { userStreaks } from "@/db/schema";
import { getSession } from "@/lib/session";
import { dateDifference, rangoonDate } from "@/lib/records";

export type StreakActionState = { claimed?: boolean; currentDays?: number; longestDays?: number; message?: string };

export async function claimDailyStreak(): Promise<StreakActionState> {
  const session = await getSession();
  if (!session) return { message: "Sign in to claim your daily streak." };
  const userId = session.user.id;
  const today = rangoonDate();
  const db = getDb();
  const previous = (await db.select().from(userStreaks).where(eq(userStreaks.userId, userId)).limit(1))[0];
  if (previous?.lastClaimedOn === today) return { claimed: true, currentDays: previous.currentDays, longestDays: previous.longestDays, message: "Today’s streak is already claimed." };
  const gap = previous?.lastClaimedOn ? dateDifference(today, previous.lastClaimedOn) : null;
  const currentDays = !previous ? 1 : gap === 1 ? previous.currentDays + 1 : gap !== null && gap <= 3 ? previous.currentDays + 1 : 1;
  const longestDays = Math.max(previous?.longestDays ?? 0, currentDays);
  if (!previous) {
    const inserted = await db.insert(userStreaks).values({ userId, currentDays, longestDays, lastClaimedOn: today }).onConflictDoNothing().returning({ userId: userStreaks.userId });
    if (!inserted.length) return { message: "Your streak is already being updated. Refresh and check again." };
  } else {
    const priorDate = previous.lastClaimedOn;
    const updated = await db.update(userStreaks).set({ currentDays, longestDays, lastClaimedOn: today, updatedAt: new Date() }).where(and(eq(userStreaks.userId, userId), priorDate === null ? isNull(userStreaks.lastClaimedOn) : eq(userStreaks.lastClaimedOn, priorDate))).returning({ userId: userStreaks.userId });
    if (!updated.length) return { message: "Could not update your streak. Please try again." };
  }
  return { claimed: true, currentDays, longestDays, message: `Day ${currentDays} streak claimed!` };
}
