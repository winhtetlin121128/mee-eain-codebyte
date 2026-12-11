"use server";
import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { communityAnswerVotes, communityAnswers, communityQuestionVotes, communityQuestions, courses, posts, type LessonChapter } from "@/db/schema";
import { communityChannels } from "@/lib/community-channels";
import { getSession } from "@/lib/session";
import { getCourseBrandMetadata } from "@/lib/course-brand";

function value(form: FormData, key: string, max = 4000) {
  const result = String(form.get(key) ?? "").trim();
  if (!result || result.length > max) throw new Error(`${key} is required and must be under ${max} characters.`);
  return result;
}
function isCourseTitleConflict(error: unknown) {
  const seen = new Set<object>();
  let current: unknown = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const detail = current as Record<string, unknown>;
    if (detail.code === "23505" && detail.constraint === "courses_title_unique") return true;
    current = detail.cause;
  }
  return false;
}
function readChapterLine(line: string): LessonChapter | null {
  const match = line.trim().match(/^(\d{1,3}:\d{2}(?::\d{2})?)(?:\s*\/\s*\d{1,3}:\d{2}(?::\d{2})?)?\s*(?:[|–—-]\s*)?(.{1,140})$/);
  if (!match) return null;
  const parts = match[1].split(":").map(Number);
  if (parts.length === 2 ? parts[1] >= 60 : parts[1] >= 60 || parts[2] >= 60) return null;
  const startSeconds = parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0] * 3600 + parts[1] * 60 + parts[2];
  return { title: match[2].trim(), startSeconds };
}
function validChapterSequence(chapters: LessonChapter[]) {
  return chapters.length > 0 && chapters.length <= 100 && chapters[0].startSeconds === 0 && chapters.every((chapter, index) => index === 0 || chapter.startSeconds > chapters[index - 1].startSeconds);
}
function parseManualChapters(input: string): LessonChapter[] {
  const lines = input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length || lines.length > 100) throw new Error("Add between 1 and 100 video chapters.");
  const chapters = lines.map(readChapterLine);
  if (chapters.some((chapter) => !chapter)) throw new Error("Use one chapter per line, formatted like 00:00 What is Python?");
  const valid = chapters as LessonChapter[];
  if (valid.some((chapter) => chapter.startSeconds < 0)) throw new Error("Chapter timestamps must be valid.");
  if (valid[0].startSeconds !== 0) throw new Error("The first chapter must start at 00:00.");
  if (valid.some((chapter, index) => index > 0 && chapter.startSeconds <= valid[index - 1].startSeconds)) throw new Error("Chapter timestamps must be in ascending order with no duplicates.");
  return valid;
}
function parseVideoDescriptionChapters(description: string): LessonChapter[] {
  const chapters = description.split(/\r?\n/).map(readChapterLine).filter((chapter): chapter is LessonChapter => chapter !== null);
  return chapters.length >= 3 && validChapterSequence(chapters) ? chapters : [];
}
async function fetchYouTubeChapters(videoId: string): Promise<LessonChapter[]> {
  const apiKey = process.env.YOUTUBE_DATA_API_KEY?.trim();
  if (!apiKey) return [];
  try {
    const endpoint = new URL("https://www.googleapis.com/youtube/v3/videos");
    endpoint.searchParams.set("part", "snippet"); endpoint.searchParams.set("id", videoId); endpoint.searchParams.set("key", apiKey);
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (!response.ok) return [];
    const result = await response.json() as { items?: Array<{ snippet?: { description?: string } }> };
    return parseVideoDescriptionChapters(result.items?.[0]?.snippet?.description ?? "");
  } catch { return []; }
}
async function signedIn() {
  const session = await getSession();
  if (!session) throw new Error("Please sign in first.");
  return session.user;
}

export type VolunteerCourseFormState = { error?: string; success?: string };

export async function submitVolunteerCourse(_previousState: VolunteerCourseFormState, form: FormData): Promise<VolunteerCourseFormState> {
  try {
    const user = await signedIn();
    if (user.role !== "volunteer") return { error: "Only volunteers can submit courses." };
    const title = value(form, "title", 140);
    const description = value(form, "description");
    const level = value(form, "level", 40);
    const rawImageUrl = String(form.get("imageUrl") ?? "").trim();
    let imageUrl: string | null = null;
    if (rawImageUrl) {
      try {
        const image = new URL(rawImageUrl);
        if (image.protocol !== "https:") return { error: "Course icon must use a secure image URL." };
        imageUrl = image.toString();
      } catch {
        return { error: "Upload a valid course icon or remove it before submitting." };
      }
    }
    const submittedVideoUrl = value(form, "videoUrl", 500);
    let parsedUrl: URL;
    try { parsedUrl = new URL(submittedVideoUrl); } catch { return { error: "Enter a valid YouTube video link." }; }
    const allowedHosts = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"];
    if (!allowedHosts.includes(parsedUrl.hostname)) return { error: "Enter a valid YouTube video link." };
    const videoId = parsedUrl.hostname === "youtu.be" ? parsedUrl.pathname.split("/").filter(Boolean)[0] : parsedUrl.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? parsedUrl.searchParams.get("v");
    if (!videoId || !/^[\w-]{11}$/.test(videoId)) return { error: "Enter a valid YouTube video link." };
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const brand = getCourseBrandMetadata(title, description, videoUrl);
    const chapters = await fetchYouTubeChapters(videoId);
    const manualChapters = String(form.get("lessonChapters") ?? "").trim();
    const savedChapters = chapters.length ? chapters : manualChapters ? parseManualChapters(manualChapters) : [];
    if (!savedChapters.length) return { error: "No YouTube chapters were found. Add one timestamp and title per video part below." };
    try {
      await getDb().insert(courses).values({ title, description, level, imageUrl, ...brand, lessonsCount: savedChapters.length, lessonChapters: savedChapters, videoUrl, submittedById: user.id, isApproved: false, isRejected: false, isPublished: false });
    } catch (error) {
      if (isCourseTitleConflict(error)) return { error: "A course with this title already exists. Choose a different title and submit again." };
      console.error("Unable to save volunteer course submission", error);
      return { error: "We couldn’t save your course right now. Please try again in a moment." };
    }
    revalidatePath("/volunteer/courses"); revalidatePath("/admin/course"); revalidatePath("/admin");
    return { success: "Course sent for admin review." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Please check the course details and try again." };
  }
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
  const requestedChannel = String(form.get("channel") ?? "general");
  const channel = communityChannels.find((item) => item.id === requestedChannel) ?? communityChannels[0];
  const tags = [`channel:${channel.id}`, ...rawTags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean).slice(0, 5)];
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
