"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { jobs, opportunityApplications, opportunityChecklists, scholarships, type ApplicationStep } from "@/db/schema";
import { requireRole } from "@/lib/guards";

const urlSchema = z.string().trim().url().refine((value) => value.startsWith("https://"), "Use a secure https URL.");
const baseSchema = z.object({ id: z.string().uuid().optional(), title: z.string().trim().min(3).max(180), organization: z.string().trim().min(2).max(180), applyUrl: urlSchema, logoUrl: z.union([urlSchema, z.literal("")]).default(""), location: z.string().trim().min(2).max(180).default("Global"), region: z.string().trim().min(2).max(180).default("Global"), workMode: z.enum(["Remote", "Hybrid", "On-site", "Global", "Not specified"]).default("Remote"), status: z.enum(["Open Now", "Upcoming", "Rolling", "Closed"]).default("Open Now"), deadline: z.string().trim().max(180).default("Check official site"), recommendedLevel: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"), tags: z.array(z.string().trim().min(1).max(50)).max(12).default([]), requiredSkills: z.array(z.string().trim().min(1).max(80)).max(20).default([]), description: z.string().trim().max(3000).default(""), applicationSteps: z.array(z.object({ title: z.string().trim().min(2).max(160), detail: z.string().trim().max(800) })).min(1).max(20), featured: z.boolean().default(false) });
const scholarshipSchema = baseSchema.extend({ degreeLevel: z.string().trim().min(2).max(120), fundingType: z.enum(["Fully Funded", "Partial / Stipend", "Tuition Waiver"]), itRelevance: z.string().trim().max(1000).default(""), whatToImprove: z.array(z.string().trim().min(1).max(200)).max(20).default([]) });
const jobSchema = baseSchema.extend({ roleType: z.enum(["Internship", "Junior", "Full-Time", "Part-Time", "Freelance / Project", "Restaurant Crew", "RSC Crew"]), compensationOrStipend: z.string().trim().max(180).default("Not listed") });
const submissionSchema = z.object({ resumeUrl: urlSchema, portfolioUrl: z.union([urlSchema, z.literal("")]).default(""), note: z.string().trim().max(3000).default("") });

export async function submitOpportunityApplication(kind: "scholarship" | "job", opportunityId: string, input: unknown) {
  const user = await requireRole("user");
  const id = z.string().uuid().parse(opportunityId);
  const data = submissionSchema.parse(input);
  const db = getDb();
  const [listing] = kind === "scholarship"
    ? await db.select({ id: scholarships.id }).from(scholarships).where(and(eq(scholarships.id, id), eq(scholarships.isOpen, true))).limit(1)
    : await db.select({ id: jobs.id }).from(jobs).where(and(eq(jobs.id, id), eq(jobs.isOpen, true))).limit(1);
  if (!listing) return { ok: false as const, message: "This opportunity is no longer accepting submissions." };
  const [saved] = await db.insert(opportunityApplications).values({ userId: user.id, opportunityType: kind, opportunityId: id, resumeUrl: data.resumeUrl, portfolioUrl: data.portfolioUrl || null, note: data.note }).onConflictDoNothing().returning({ id: opportunityApplications.id });
  if (!saved) return { ok: false as const, message: "You have already submitted your interest for this opportunity." };
  revalidatePath(`/admin/${kind === "scholarship" ? "scholarship" : "job"}`);
  revalidatePath(`/app/dashboard/${kind === "scholarship" ? "scholarships" : "jobs"}`);
  return { ok: true as const, message: "Your interest was sent to the Mee-Eain admin team. Apply on the official site as well." };
}

export async function saveOpportunity(kind: "scholarship" | "job", input: unknown) {
  await requireRole("admin");
  const db = getDb();
  if (kind === "scholarship") {
    const data = scholarshipSchema.parse(input);
    const { id, ...rest } = data;
    const values = { title: rest.title, organization: rest.organization, logoUrl: rest.logoUrl || null, domain: new URL(rest.applyUrl).hostname.replace(/^www\./, ""), location: rest.location, region: rest.region, degreeLevel: rest.degreeLevel, fundingType: rest.fundingType, itRelevance: rest.itRelevance, tags: rest.tags, requiredSkills: rest.requiredSkills, recommendedLevel: rest.recommendedLevel, deadline: rest.deadline, status: rest.status, applyUrl: rest.applyUrl, description: rest.description, whatToImprove: rest.whatToImprove, applicationSteps: rest.applicationSteps as ApplicationStep[], featured: rest.featured, isOpen: rest.status !== "Closed", updatedAt: new Date() };
    if (id) await db.update(scholarships).set(values).where(eq(scholarships.id, id)); else await db.insert(scholarships).values(values);
  } else {
    const data = jobSchema.parse(input);
    const { id, ...rest } = data;
    const values = { title: rest.title, company: rest.organization, location: rest.location, type: rest.roleType, isOpen: rest.status !== "Closed", logoUrl: rest.logoUrl || null, domain: new URL(rest.applyUrl).hostname.replace(/^www\./, ""), region: rest.region, workMode: rest.workMode, tags: rest.tags, requiredSkills: rest.requiredSkills, recommendedLevel: rest.recommendedLevel, deadline: rest.deadline, status: rest.status, applyUrl: rest.applyUrl, description: rest.description, compensationOrStipend: rest.compensationOrStipend, applicationSteps: rest.applicationSteps as ApplicationStep[], featured: rest.featured, updatedAt: new Date() };
    if (id) await db.update(jobs).set(values).where(eq(jobs.id, id)); else await db.insert(jobs).values(values);
  }
  revalidatePath("/admin"); revalidatePath("/admin/scholarship"); revalidatePath("/admin/job"); revalidatePath("/app/dashboard/scholarships"); revalidatePath("/app/dashboard/jobs"); revalidatePath("/app/dashboard");
}

export async function deleteOpportunity(kind: "scholarship" | "job", id: string) {
  await requireRole("admin");
  const parsed = z.string().uuid().parse(id);
  if (kind === "scholarship") await getDb().delete(scholarships).where(eq(scholarships.id, parsed)); else await getDb().delete(jobs).where(eq(jobs.id, parsed));
  revalidatePath("/admin/scholarship"); revalidatePath("/admin/job"); revalidatePath(`/app/dashboard/${kind === "scholarship" ? "scholarships" : "jobs"}`);
}

export async function toggleOpportunityChecklist(kind: "scholarship" | "job", id: string, stepIndex: number) {
  const user = await requireRole("user");
  const parsedId = z.string().uuid().parse(id);
  const index = z.number().int().min(0).max(19).parse(stepIndex);
  const db = getDb();
  const exists = kind === "scholarship" ? await db.select({ id: scholarships.id }).from(scholarships).where(eq(scholarships.id, parsedId)).limit(1) : await db.select({ id: jobs.id }).from(jobs).where(eq(jobs.id, parsedId)).limit(1);
  if (!exists.length) throw new Error("Opportunity not found.");
  const [saved] = await db.select().from(opportunityChecklists).where(and(eq(opportunityChecklists.userId, user.id), eq(opportunityChecklists.opportunityType, kind), eq(opportunityChecklists.opportunityId, parsedId))).limit(1);
  const completed = new Set(saved?.completedSteps ?? []);
  if (completed.has(index)) completed.delete(index); else completed.add(index);
  const completedSteps = [...completed].sort((a, b) => a - b);
  await db.insert(opportunityChecklists).values({ userId: user.id, opportunityType: kind, opportunityId: parsedId, completedSteps, storageKey: "mee_eain_scholarship_checklist", updatedAt: new Date() }).onConflictDoUpdate({ target: [opportunityChecklists.userId, opportunityChecklists.opportunityType, opportunityChecklists.opportunityId], set: { completedSteps, updatedAt: new Date() } });
  revalidatePath(`/app/dashboard/${kind === "scholarship" ? "scholarships" : "jobs"}`);
  return completedSteps;
}
