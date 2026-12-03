"use server";

import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { userStreaks, users } from "@/db/schema";
import { getSession } from "@/lib/session";
import { dateDifference, getStreakSnapshot, localDateInTimeZone } from "@/lib/records";
import { z } from "zod";

export type StreakActionState = { claimed?: boolean; currentDays?: number; longestDays?: number; message?: string };

function parseTimeZone(value: unknown) {
  const timeZone = z.string().trim().min(1).max(100).parse(value);
  try { new Intl.DateTimeFormat("en", { timeZone }).format(new Date()); }
  catch { throw new Error("Your browser returned an invalid time zone."); }
  return timeZone;
}

export async function syncStreakTimeZone(input: string) {
  const session = await getSession();
  if (!session) throw new Error("Sign in to sync your local streak time.");
  const timeZone = parseTimeZone(input);
  if (session.user.timeZone !== timeZone) await getDb().update(users).set({ timeZone }).where(eq(users.id, session.user.id));
  return getStreakSnapshot(session.user.id, timeZone);
}

export async function claimDailyStreak(_previous: StreakActionState, formData: FormData): Promise<StreakActionState> {
  const session = await getSession();
  if (!session) return { message: "Sign in to claim your daily streak." };
  const userId = session.user.id;
  const timeZone = parseTimeZone(formData.get("timeZone") || session.user.timeZone);
  if (session.user.timeZone !== timeZone) await getDb().update(users).set({ timeZone }).where(eq(users.id, userId));
  const today = localDateInTimeZone(timeZone);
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
