"use server";
import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { communityAnswerVotes, communityAnswers, communityQuestionVotes, communityQuestions, courses, posts } from "@/db/schema";
import { getSession } from "@/lib/session";

function value(form: FormData, key: string, max = 4000) {
  const result = String(form.get(key) ?? "").trim();
  if (!result || result.length > max) throw new Error(`${key} is required and must be under ${max} characters.`);
  return result;
}
async function signedIn() {
  const session = await getSession();
  if (!session) throw new Error("Please sign in first.");
  return session.user;
}

export async function submitVolunteerCourse(form: FormData) {
  const user = await signedIn();
  if (user.role !== "volunteer") throw new Error("Only volunteers can submit courses.");
  const lessonsCount = Number(form.get("lessonsCount"));
  if (!Number.isInteger(lessonsCount) || lessonsCount < 1 || lessonsCount > 100) throw new Error("Enter a lesson count from 1 to 100.");
  const videoUrl = value(form, "videoUrl", 500);
  let parsedUrl: URL;
  try { parsedUrl = new URL(videoUrl); } catch { throw new Error("Enter a valid YouTube video link."); }
  const allowedHosts = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"];
  if (!allowedHosts.includes(parsedUrl.hostname)) throw new Error("Enter a valid YouTube video link.");
  const videoId = parsedUrl.hostname === "youtu.be" ? parsedUrl.pathname.split("/").filter(Boolean)[0] : parsedUrl.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? parsedUrl.searchParams.get("v");
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) throw new Error("Enter a valid YouTube video link.");
  await getDb().insert(courses).values({ title: value(form, "title", 140), description: value(form, "description"), level: value(form, "level", 40), lessonsCount, videoUrl: `https://www.youtube.com/watch?v=${videoId}`, submittedById: user.id, isApproved: false, isRejected: false, isPublished: false });
  revalidatePath("/volunteer"); revalidatePath("/admin/course"); revalidatePath("/admin");
}

export async function reviewVolunteerCourse(form: FormData) {
  const user = await signedIn();
  if (user.role !== "admin") throw new Error("Admin access required.");
  const id = value(form, "id", 64);
  const approve = form.get("decision") === "approve";
  await getDb().update(courses).set({ isApproved: approve, isRejected: !approve, isPublished: approve }).where(eq(courses.id, id));
  revalidatePath("/admin/course"); revalidatePath("/admin"); revalidatePath("/app/dashboard/courses");
}

export async function askCommunityQuestion(form: FormData) {
  const user = await signedIn();
  const rawTags = String(form.get("tags") ?? "").trim();
  if (rawTags.length > 160) throw new Error("Tags must be under 160 characters.");
  const tags = rawTags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean).slice(0, 5);
  await getDb().insert(communityQuestions).values({ authorId: user.id, title: value(form, "title", 180), body: value(form, "body"), tags });
  revalidatePath("/app/dashboard/community"); revalidatePath("/admin/community"); revalidatePath("/volunteer/community");
}

export async function answerCommunityQuestion(form: FormData) {
  const user = await signedIn();
  await getDb().insert(communityAnswers).values({ questionId: value(form, "questionId", 64), authorId: user.id, body: value(form, "body") });
  revalidatePath("/app/dashboard/community"); revalidatePath("/admin/community"); revalidatePath("/volunteer/community");
}

export async function voteCommunityQuestion(form: FormData) {
  const user = await signedIn();
  const db = getDb();
  const questionId = value(form, "questionId", 64);
  const question = (await db.select().from(communityQuestions).where(eq(communityQuestions.id, questionId)).limit(1))[0];
  if (!question) throw new Error("Question not found.");
  if (question.authorId === user.id) throw new Error("You can’t vote on your own question.");
  const [vote] = await db.insert(communityQuestionVotes).values({ questionId, userId: user.id }).onConflictDoNothing().returning({ id: communityQuestionVotes.id });
  if (vote) await db.update(communityQuestions).set({ votes: sql`${communityQuestions.votes} + 1` }).where(eq(communityQuestions.id, questionId));
  revalidatePath("/app/dashboard/community"); revalidatePath("/admin/community"); revalidatePath("/volunteer/community");
}

export async function voteCommunityAnswer(form: FormData) {
  const user = await signedIn();
  const db = getDb();
  const answerId = value(form, "answerId", 64);
  const answer = (await db.select().from(communityAnswers).where(eq(communityAnswers.id, answerId)).limit(1))[0];
  if (!answer) throw new Error("Answer not found.");
  if (answer.authorId === user.id) throw new Error("You can’t vote on your own answer.");
  const [vote] = await db.insert(communityAnswerVotes).values({ answerId, userId: user.id }).onConflictDoNothing().returning({ id: communityAnswerVotes.id });
  if (vote) await db.update(communityAnswers).set({ votes: sql`${communityAnswers.votes} + 1` }).where(eq(communityAnswers.id, answerId));
  revalidatePath("/app/dashboard/community"); revalidatePath("/admin/community"); revalidatePath("/volunteer/community");
}

export async function acceptCommunityAnswer(form: FormData) {
  const user = await signedIn();
  const db = getDb();
  const answerId = value(form, "answerId", 64);
  const answer = (await db.select().from(communityAnswers).where(eq(communityAnswers.id, answerId)).limit(1))[0];
  if (!answer) throw new Error("Answer not found.");
  const question = (await db.select().from(communityQuestions).where(eq(communityQuestions.id, answer.questionId)).limit(1))[0];
  if (!question || question.authorId !== user.id) throw new Error("Only the question author can accept an answer.");
  await db.update(communityAnswers).set({ isAccepted: false }).where(eq(communityAnswers.questionId, answer.questionId));
  await db.update(communityAnswers).set({ isAccepted: true }).where(eq(communityAnswers.id, answerId));
  revalidatePath("/app/dashboard/community"); revalidatePath("/admin/community"); revalidatePath("/volunteer/community");
}

export async function createVolunteerPost(form: FormData) {
  const user = await signedIn();
  if (user.role !== "volunteer") throw new Error("Only volunteers can create posts.");
  await getDb().insert(posts).values({ title: value(form, "title", 180), category: "volunteer", summary: value(form, "summary", 400), body: value(form, "body"), location: value(form, "location", 120), link: value(form, "link", 500), isPublished: true, authorId: user.id });
  revalidatePath("/volunteer"); revalidatePath("/admin/post");
}
