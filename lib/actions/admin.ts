"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { courses, games, jobs, postCategory, posts, reports, userRole, users } from "@/db/schema";
import { requireRole } from "@/lib/guards";
import { getCourseBrandMetadata } from "@/lib/course-brand";

const optionalImageUrl = z.union([z.string().url().refine((value) => value.startsWith("https://")), z.literal("")]).default("");
const optionalCourseUrl = z.union([z.string().url().refine((value) => value.startsWith("https://")), z.literal("")]).default("");
const recordSchema = z.object({ id: z.string().uuid().optional(), title: z.string().trim().min(2).max(180), description: z.string().max(2000).default(""), category: z.enum(postCategory.enumValues).default("event"), summary: z.string().max(500).default(""), body: z.string().max(5000).default(""), location: z.string().max(180).default("Online"), link: z.string().max(500).default("#"), level: z.string().max(80).default("Beginner"), lessonsCount: z.coerce.number().int().min(1).max(100).default(1), imageUrl: optionalImageUrl, videoUrl: optionalCourseUrl, company: z.string().max(180).default(""), type: z.string().max(100).default("Full-time"), isOpen: z.boolean().default(true), isActive: z.boolean().default(true), isPublished: z.boolean().default(true) });
type Resource = "post" | "course" | "job" | "game";
export async function saveResource(resource: Resource, input: unknown) {
  await requireRole("admin"); const data = recordSchema.parse(input); const db = getDb();
  if (resource === "post") { const values = { title: data.title, category: data.category, summary: data.summary, body: data.body, location: data.location, link: data.link, isPublished: data.isPublished }; if (data.id) await db.update(posts).set(values).where(eq(posts.id, data.id)); else await db.insert(posts).values(values); }
  else if (resource === "course") { const brand = getCourseBrandMetadata(data.title, data.description, data.videoUrl || null); const values = { title: data.title, description: data.description, level: data.level, lessonsCount: data.lessonsCount, imageUrl: data.imageUrl || null, videoUrl: data.videoUrl || null, ...brand, isPublished: data.isPublished }; if (data.id) await db.update(courses).set(values).where(eq(courses.id, data.id)); else await db.insert(courses).values(values); }
  else if (resource === "job") { const values = { title: data.title, company: data.company, location: data.location, type: data.type, isOpen: data.isOpen }; if (data.id) await db.update(jobs).set(values).where(eq(jobs.id, data.id)); else await db.insert(jobs).values(values); }
  else { const values = { title: data.title, description: data.description, isActive: data.isActive }; if (data.id) await db.update(games).set(values).where(eq(games.id, data.id)); else await db.insert(games).values(values); }
  revalidatePath("/admin"); revalidatePath(`/admin/${resource}`);
}
export async function deleteResource(resource: Resource, id: string) {
  await requireRole("admin"); const parsed = z.string().uuid().parse(id); const db = getDb(); if (resource === "post") await db.delete(posts).where(eq(posts.id, parsed)); else if (resource === "course") await db.delete(courses).where(eq(courses.id, parsed)); else if (resource === "job") await db.delete(jobs).where(eq(jobs.id, parsed)); else await db.delete(games).where(eq(games.id, parsed)); revalidatePath("/admin"); revalidatePath(`/admin/${resource}`);
}
export async function setUserRole(id: string, role: "user" | "admin" | "volunteer") { await requireRole("admin"); await getDb().update(users).set({ role: z.enum(userRole.enumValues).parse(role) }).where(eq(users.id, z.string().uuid().parse(id))); revalidatePath("/admin/user"); }
export async function resolveReport(id: string) { await requireRole("admin"); await getDb().update(reports).set({ status: "resolved" }).where(eq(reports.id, z.string().uuid().parse(id))); revalidatePath("/admin/report"); }
