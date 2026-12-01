"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { communityAnswers, communityQuestions, courses, posts } from "@/db/schema";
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
  if (!Number.isInteger(lessonsCount) || lessonsCount < 1) throw new Error("Enter a valid lesson count.");
  await getDb().insert(courses).values({ title: value(form, "title", 140), description: value(form, "description"), level: value(form, "level", 40), lessonsCount, submittedById: user.id, isApproved: false, isRejected: false, isPublished: false });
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
  const tags = value(form, "tags", 160).split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean).slice(0, 5);
  await getDb().insert(communityQuestions).values({ authorId: user.id, title: value(form, "title", 180), body: value(form, "body"), tags });
  revalidatePath("/app/dashboard/community"); revalidatePath("/admin/community"); revalidatePath("/volunteer/community");
}

export async function answerCommunityQuestion(form: FormData) {
  const user = await signedIn();
  await getDb().insert(communityAnswers).values({ questionId: value(form, "questionId", 64), authorId: user.id, body: value(form, "body") });
  revalidatePath("/app/dashboard/community"); revalidatePath("/admin/community"); revalidatePath("/volunteer/community");
}

export async function createVolunteerPost(form: FormData) {
  const user = await signedIn();
  if (user.role !== "volunteer") throw new Error("Only volunteers can create posts.");
  await getDb().insert(posts).values({ title: value(form, "title", 180), category: "volunteer", summary: value(form, "summary", 400), body: value(form, "body"), location: value(form, "location", 120), link: value(form, "link", 500), isPublished: true, authorId: user.id });
  revalidatePath("/volunteer"); revalidatePath("/admin/post");
}
