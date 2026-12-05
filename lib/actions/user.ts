"use server";
import { and, desc, eq, inArray, isNull, notInArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { achievements, bookProgress, bottles, conversations, courses, enrollments, items, learningActivity, quizAnswers, quizOptions, quizQuestions, userAchievements, userItems, users, type ProfileProject } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { getSession } from "@/lib/session";
import { getYouTubeVideoId } from "@/lib/course-resource";
import { questions as careerQuestions, scoreCareerQuiz } from "@/data/quizData";

export async function saveProfile(input: { name: string; bio: string; avatarUrl?: string | null; backgroundUrl?: string | null }) {
  const session = await getSession(); if (!session) throw new Error("Please sign in first."); const user = session.user;
  const imageUrl = z.string().url().max(2048).refine((value) => { try { return new URL(value).protocol === "https:"; } catch { return false; } });
  const data = z.object({ name: z.string().trim().min(2).max(80), bio: z.string().max(500), avatarUrl: imageUrl.nullable().optional(), backgroundUrl: imageUrl.nullable().optional() }).parse(input);
  await getDb().update(users).set(data).where(eq(users.id, user.id)); revalidatePath("/app/dashboard/profile"); revalidatePath("/volunteer/profile"); revalidatePath("/admin/profile");
}
export async function saveProfileProjects(input: unknown) {
  const session = await getSession(); if (!session) throw new Error("Please sign in first.");
  const url = z.string().trim().max(500).refine((value) => { if (!value) return true; try { return ["https:", "http:"].includes(new URL(value).protocol); } catch { return false; } });
  const projects = z.array(z.object({ id: z.string().min(1).max(80), title: z.string().trim().min(1).max(80), description: z.string().trim().max(500), url, skills: z.array(z.string().trim().min(1).max(32)).max(12) })).max(12).parse(input) as ProfileProject[];
  await getDb().update(users).set({ profileProjects: projects }).where(eq(users.id, session.user.id));
  revalidatePath("/app/dashboard/profile"); revalidatePath("/volunteer/profile"); revalidatePath("/admin/profile");
}
export async function saveProfileSkills(input: unknown) {
  const session = await getSession(); if (!session) throw new Error("Please sign in first.");
  const skills = [...new Set(z.array(z.string().trim().min(1).max(32)).max(20).parse(input).map((skill) => skill.replace(/\s+/g, " ")))];
  await getDb().update(users).set({ profileSkills: skills }).where(eq(users.id, session.user.id));
  revalidatePath("/app/dashboard/profile"); revalidatePath("/volunteer/profile"); revalidatePath("/admin/profile");
}
export async function submitQuiz(optionIds: string[]) {
  const user = await requireRole("user"); if (user.quizCompleted) throw new Error("This quiz has already been completed."); const ids = z.array(z.string().uuid()).length(3).parse(optionIds); const db = getDb();
  const options = await db.select().from(quizOptions).where(inArray(quizOptions.id, ids));
  if (options.length !== 3 || new Set(options.map((option) => option.questionId)).size !== 3) throw new Error("Choose one answer for each quiz question.");
  const questionCount = (await db.select({ value: sql<number>`count(*)::int` }).from(quizQuestions))[0]?.value ?? 0;
  if (questionCount !== 3) throw new Error("The career quiz is not configured.");
  const counts = new Map<string, number>(); for (const option of options) counts.set(option.careerTag, (counts.get(option.careerTag) ?? 0) + 1);
  const career = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "developer";
  for (const option of options) await db.insert(quizAnswers).values({ userId: user.id, questionId: option.questionId, optionId: option.id });
  await db.update(users).set({ quizCompleted: true, careerResult: career, xp: sql`${users.xp} + 50` }).where(eq(users.id, user.id));
  await db.insert(learningActivity).values({ userId: user.id, kind: "career_quiz", xpEarned: 50 });
  if (Math.floor((user.xp + 50) / 50) > Math.floor(user.xp / 50)) {
    const bottle = (await db.select().from(items).where(eq(items.name, "Empty Bottle")).limit(1))[0];
    if (bottle) await db.insert(userItems).values({ userId: user.id, itemId: bottle.id, quantity: 1 }).onConflictDoUpdate({ target: [userItems.userId, userItems.itemId], set: { quantity: sql`${userItems.quantity} + 1` } });
  }
  const firstQuiz = (await db.select().from(achievements).where(eq(achievements.key, "first-quiz")).limit(1))[0];
  if (firstQuiz) await db.insert(userAchievements).values({ userId: user.id, achievementId: firstQuiz.id }).onConflictDoNothing();
  revalidatePath("/app");
  return career;
}

export async function saveCareerDiscoveryResult(rawAnswers: unknown) {
  const user = await requireRole("user");
  const answers = z.array(z.union([z.string().length(1), z.array(z.string().length(1)).max(4)]))
    .refine((value) => [12, 24, careerQuestions.length].includes(value.length), "Results can be saved after 12, 24, or 30 answers.")
    .parse(rawAnswers);
  for (const [index, question] of careerQuestions.slice(0, answers.length).entries()) {
    const selected = Array.isArray(answers[index]) ? answers[index] : [answers[index]];
    if ((question.multiSelect && (selected.length < 1 || selected.length > question.maxSelections || (selected.includes("G") && selected.length > 1))) || (!question.multiSelect && selected.length !== 1) || new Set(selected).size !== selected.length || selected.some((letter) => !question.options.some((option) => option.letter === letter))) {
      throw new Error("Please answer every career question before saving your result.");
    }
  }

  const result = scoreCareerQuiz(answers);
  const db = getDb();
  let firstCompletion = false;
  if (answers.length === careerQuestions.length) {
    const [completed] = await db.update(users)
      .set({ quizCompleted: true, careerResult: result.primaryRole.name, xp: sql`${users.xp} + 50` })
      .where(and(eq(users.id, user.id), eq(users.quizCompleted, false)))
      .returning({ id: users.id });
    firstCompletion = Boolean(completed);
  } else {
    await db.update(users).set({ careerResult: result.primaryRole.name }).where(eq(users.id, user.id));
  }

  if (firstCompletion) {
    await db.insert(learningActivity).values({ userId: user.id, kind: "career_quiz", xpEarned: 50 });
    const firstQuiz = (await db.select().from(achievements).where(eq(achievements.key, "first-quiz")).limit(1))[0];
    if (firstQuiz) await db.insert(userAchievements).values({ userId: user.id, achievementId: firstQuiz.id }).onConflictDoNothing();
    if (Math.floor((user.xp + 50) / 50) > Math.floor(user.xp / 50)) {
      const bottle = (await db.select().from(items).where(eq(items.name, "Empty Bottle")).limit(1))[0];
      if (bottle) await db.insert(userItems).values({ userId: user.id, itemId: bottle.id, quantity: 1 }).onConflictDoUpdate({ target: [userItems.userId, userItems.itemId], set: { quantity: sql`${userItems.quantity} + 1` } });
    }
  } else if (answers.length === careerQuestions.length) {
    await db.update(users).set({ careerResult: result.primaryRole.name }).where(eq(users.id, user.id));
  }

  revalidatePath("/app");
  revalidatePath("/app/dashboard");
  return { ...result, profile: { id: user.id, name: user.name, email: user.email, role: user.role, isAuthenticated: true, quizCompleted: user.quizCompleted || answers.length === careerQuestions.length, careerResult: result.primaryRole.name } };
}
export async function enroll(courseId: string) {
  const user = await requireRole("user"); const id = z.string().uuid().parse(courseId); const db = getDb();
  const course = (await db.select({ id: courses.id }).from(courses).where(and(eq(courses.id, id), eq(courses.isPublished, true), eq(courses.isApproved, true))).limit(1))[0];
  if (!course) throw new Error("This course is not available for enrollment.");
  await db.insert(enrollments).values({ userId: user.id, courseId: id }).onConflictDoNothing(); revalidatePath("/app/dashboard/courses");
}
export async function recordCourseWatch(courseId: string, reportedPositionSeconds: number, reportedDurationSeconds: number) {
  const user = await requireRole("user");
  const id = z.string().uuid().parse(courseId);
  const position = z.number().int().min(0).max(86400).parse(reportedPositionSeconds);
  const duration = z.number().int().min(1).max(86400).parse(reportedDurationSeconds);
  const db = getDb();
  const course = (await db.select({ id: courses.id, videoUrl: courses.videoUrl, videoDurationSeconds: courses.videoDurationSeconds, lessonsCount: courses.lessonsCount, lessonChapters: courses.lessonChapters }).from(courses).where(and(eq(courses.id, id), eq(courses.isPublished, true), eq(courses.isApproved, true))).limit(1))[0];
  if (!getYouTubeVideoId(course?.videoUrl ?? null)) throw new Error("This course has no available video.");
  const enrollment = (await db.select().from(enrollments).where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, id))).limit(1))[0];
  if (!enrollment) throw new Error("Enroll in this course before tracking progress.");
  const videoDuration = course.videoDurationSeconds ?? duration;
  if (Math.abs(videoDuration - duration) > 2) throw new Error("The reported video duration does not match this course.");
  if (course.videoDurationSeconds === null) await db.update(courses).set({ videoDurationSeconds: videoDuration }).where(and(eq(courses.id, id), isNull(courses.videoDurationSeconds)));
  const now = new Date();
  const elapsed = enrollment.lastWatchedAt ? Math.max(0, Math.floor((now.getTime() - enrollment.lastWatchedAt.getTime()) / 1000)) : 0;
  const previousPosition = enrollment.lastPositionSeconds;
  // Count only short, forward playback intervals. Seeks and long idle gaps reset the playback baseline.
  const delta = previousPosition !== null && elapsed <= 60 ? position - previousPosition : 0;
  const credited = delta > 0 && delta <= Math.min(30, elapsed * 2 + 4) ? delta : 0;
  const chapters = course.lessonChapters ?? [];
  const partCount = Math.min(Math.max(1, chapters.length || course.lessonsCount), 100);
  if (chapters.some((chapter) => chapter.startSeconds >= videoDuration)) throw new Error("A chapter timestamp is outside the video duration.");
  const watchedParts = Array.from({ length: partCount }, (_, index) => enrollment.lessonWatchedSeconds[index] ?? 0);
  if (credited > 0 && previousPosition !== null) {
    for (let index = 0; index < partCount; index++) {
      const segmentStart = chapters[index]?.startSeconds ?? Math.floor(index * videoDuration / partCount);
      const segmentEnd = chapters.length ? chapters[index + 1]?.startSeconds ?? videoDuration : Math.floor((index + 1) * videoDuration / partCount);
      const overlap = Math.max(0, Math.min(position, segmentEnd) - Math.max(previousPosition, segmentStart));
      watchedParts[index] = Math.min(segmentEnd - segmentStart, watchedParts[index] + overlap);
    }
  }
  const completedParts = watchedParts.flatMap((seconds, index) => {
    const segmentStart = chapters[index]?.startSeconds ?? Math.floor(index * videoDuration / partCount);
    const segmentEnd = chapters.length ? chapters[index + 1]?.startSeconds ?? videoDuration : Math.floor((index + 1) * videoDuration / partCount);
    const segmentLength = segmentEnd - segmentStart;
    return seconds >= Math.ceil(segmentLength * 0.95) ? [index + 1] : [];
  });
  const watchedSeconds = Math.min(videoDuration, Math.floor(watchedParts.reduce((sum, seconds) => sum + seconds, 0)));
  const progress = Math.min(100, Math.floor((watchedSeconds / videoDuration) * 100));
  const xpAwarded = Math.min(100, Math.floor(completedParts.length * 100 / partCount));
  const xpEarned = Math.max(0, xpAwarded - enrollment.xpAwarded);
  const [saved] = await db.update(enrollments).set({ watchedSeconds, progress, lastWatchedAt: now, lastPositionSeconds: position, lessonWatchedSeconds: watchedParts, completedParts, xpAwarded }).where(and(eq(enrollments.id, enrollment.id), sql`${enrollments.lastWatchedAt} IS NOT DISTINCT FROM ${enrollment.lastWatchedAt}`)).returning({ id: enrollments.id });
  if (saved && xpEarned > 0) {
    await db.update(users).set({ xp: sql`${users.xp} + ${xpEarned}` }).where(eq(users.id, user.id));
    revalidatePath("/app/dashboard");
  }
  if (saved && (credited > 0 || xpEarned > 0)) await db.insert(learningActivity).values({ userId: user.id, kind: "course_video", xpEarned: xpEarned, studySeconds: credited });
  const finalEnrollment = saved ? { watchedSeconds, progress, completedParts, xpAwarded } : (await db.select({ watchedSeconds: enrollments.watchedSeconds, progress: enrollments.progress, completedParts: enrollments.completedParts, xpAwarded: enrollments.xpAwarded }).from(enrollments).where(eq(enrollments.id, enrollment.id)).limit(1))[0];
  return { ...finalEnrollment, durationSeconds: videoDuration, lessonsCount: partCount, xpEarned: saved ? xpEarned : 0 };
}

export async function recordBookReading(bookId: string, isActive: boolean) {
  const user = await requireRole("user");
  const id = z.string().min(1).max(80).regex(/^[a-z0-9-]+$/).parse(bookId);
  const active = z.boolean().parse(isActive);
  const db = getDb();
  const previous = (await db.select().from(bookProgress).where(and(eq(bookProgress.userId, user.id), eq(bookProgress.bookId, id))).limit(1))[0];
  const now = new Date();
  const elapsed = previous?.lastPulseAt ? Math.floor((now.getTime() - previous.lastPulseAt.getTime()) / 1000) : 0;
  const creditedSeconds = active && previous?.lastPulseAt && elapsed >= 0 && elapsed <= 45 ? Math.min(25, elapsed) : 0;
  const readSeconds = (previous?.readSeconds ?? 0) + creditedSeconds;
  const xpAwarded = Math.min(100, Math.floor(readSeconds / 60));
  const xpEarned = Math.max(0, xpAwarded - (previous?.xpAwarded ?? 0));
  let saved = false;

  if (previous) {
    const result = await db.update(bookProgress).set({ readSeconds, xpAwarded, lastPulseAt: active ? now : null, updatedAt: now })
      .where(and(eq(bookProgress.userId, user.id), eq(bookProgress.bookId, id), eq(bookProgress.readSeconds, previous.readSeconds), sql`${bookProgress.lastPulseAt} IS NOT DISTINCT FROM ${previous.lastPulseAt}`))
      .returning({ userId: bookProgress.userId });
    saved = result.length > 0;
  } else {
    const result = await db.insert(bookProgress).values({ userId: user.id, bookId: id, readSeconds: 0, xpAwarded: 0, lastPulseAt: active ? now : null, updatedAt: now }).onConflictDoNothing().returning({ userId: bookProgress.userId });
    saved = result.length > 0;
  }

  if (saved && xpEarned > 0) {
    await db.update(users).set({ xp: sql`${users.xp} + ${xpEarned}` }).where(eq(users.id, user.id));
  }
  if (saved && (creditedSeconds > 0 || xpEarned > 0)) {
    await db.insert(learningActivity).values({ userId: user.id, kind: "book_reading", studySeconds: creditedSeconds, xpEarned });
  }
  if (saved) { revalidatePath("/app/dashboard/courses"); revalidatePath("/app/dashboard"); }
  const current = saved ? { readSeconds, xpAwarded } : (await db.select({ readSeconds: bookProgress.readSeconds, xpAwarded: bookProgress.xpAwarded }).from(bookProgress).where(and(eq(bookProgress.userId, user.id), eq(bookProgress.bookId, id))).limit(1))[0];
  return { readSeconds: current?.readSeconds ?? 0, xpAwarded: current?.xpAwarded ?? 0, xpEarned: saved ? xpEarned : 0 };
}

export async function sendLantern(body: string) {
  const user = await requireRole("user"); z.string().trim().min(1).max(500).parse(body); const db = getDb();
  const created = (await db.insert(bottles).values({ senderId: user.id, body, status: "drifting" }).returning())[0];
  const recipient = (await db.select({ id: users.id }).from(users).where(and(eq(users.role, "user"), sql`${users.id} <> ${user.id}`, notInArray(sql`${users.id}::text`, created.passedTo))).orderBy(sql`random()`).limit(1))[0];
  if (recipient) await db.update(bottles).set({ recipientId: recipient.id, status: "delivered", deliveredAt: new Date() }).where(eq(bottles.id, created.id));
  revalidatePath("/app/dashboard/bottle"); return recipient ? "delivered" : "drifting";
}
export async function receiveBottle(id: string, decision: "accept" | "release") {
  const user = await requireRole("user"); const bottleId = z.string().uuid().parse(id); const db = getDb();
  const bottle = (await db.select().from(bottles).where(and(eq(bottles.id, bottleId), eq(bottles.recipientId, user.id), eq(bottles.status, "delivered"))).limit(1))[0]; if (!bottle) throw new Error("This bottle is no longer available.");
  if (decision === "accept") {
    await db.update(bottles).set({ status: "accepted" }).where(eq(bottles.id, bottleId));
    const conversation = (await db.insert(conversations).values({ userAId: bottle.senderId, userBId: user.id, bottleId }).returning())[0];
    const achievement = (await db.select().from(achievements).where(eq(achievements.key, "first-contact")).limit(1))[0]; if (achievement) await db.insert(userAchievements).values({ userId: user.id, achievementId: achievement.id }).onConflictDoNothing();
    return conversation.id;
  }
  const passed = [...bottle.passedTo, user.id];
  const recipient = (await db.select({ id: users.id }).from(users).where(and(eq(users.role, "user"), sql`${users.id} <> ${bottle.senderId}`, notInArray(sql`${users.id}::text`, passed))).orderBy(sql`random()`).limit(1))[0];
  await db.update(bottles).set({ passedTo: passed, recipientId: recipient?.id ?? null, status: recipient ? "delivered" : "drifting", deliveredAt: recipient ? new Date() : null }).where(eq(bottles.id, bottleId)); revalidatePath("/app/dashboard/bottle"); return null;
}

export async function getPendingLanternNotifications() {
  const user = await requireRole("user"); const db = getDb();
  const rows = await db.select({ id: bottles.id, body: bottles.body }).from(bottles).where(and(eq(bottles.recipientId, user.id), eq(bottles.status, "delivered"), isNull(bottles.notificationSeenAt))).orderBy(desc(bottles.deliveredAt)).limit(10);
  return rows;
}

export async function markLanternNotificationSeen(id: string) {
  const user = await requireRole("user"); const lanternId = z.string().uuid().parse(id);
  await getDb().update(bottles).set({ notificationSeenAt: new Date() }).where(and(eq(bottles.id, lanternId), eq(bottles.recipientId, user.id), eq(bottles.status, "delivered"), isNull(bottles.notificationSeenAt)));
}
