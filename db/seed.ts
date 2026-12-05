import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { getCourseBrandMetadata } from "../lib/course-brand";

config({ path: ".env.local" });
function requiredEnvironment(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing from .env.local.`);
  return value;
}
const databaseUrl = requiredEnvironment("DATABASE_URL");
const authUrl = requiredEnvironment("NEON_AUTH_URL");
const db = drizzle(neon(databaseUrl), { schema });
const demoPassword = "MeeEain#2026";
const accounts = [
  { role: "admin" as const, name: "Admin Kyaw", email: "admin@meeeain.dev" },
  { role: "volunteer" as const, name: "Volunteer Mya", email: "volunteer@meeeain.dev" },
  { role: "user" as const, name: "Aung Aung", email: "aung@meeeain.dev" },
  { role: "user" as const, name: "Su Su", email: "susu@meeeain.dev" },
  { role: "user" as const, name: "Min Thu", email: "minthu@meeeain.dev" },
  { role: "user" as const, name: "Hnin Hnin", email: "hnin@meeeain.dev" },
];
function getAuthId(value: unknown): string | null { if (!value || typeof value !== "object") return null; const o = value as Record<string, unknown>; if (typeof o.id === "string") return o.id; for (const key of ["user", "data"]) { const id = getAuthId(o[key]); if (id) return id; } return null; }
async function main() {
for (const account of accounts) {
  let authId: string | null = null;
  try {
    const response = await fetch(`${authUrl.replace(/\/$/, "")}/sign-up/email`, { method: "POST", headers: { "content-type": "application/json", origin: process.env.APP_URL ?? "http://localhost:3000" }, body: JSON.stringify({ name: account.name, email: account.email, password: demoPassword }) });
    const body = await response.text();
    if (!response.ok && !/already exists|user already exists|email.*taken/i.test(body)) throw new Error(`Unable to seed Neon Auth account ${account.email}: ${body}`);
    try { authId = getAuthId(JSON.parse(body) as unknown); } catch { authId = null; }
  } catch (error) { if (!(error instanceof Error) || !/already exists|user already exists/i.test(error.message)) throw error; }
  await db.insert(schema.users).values({ ...account, authId }).onConflictDoUpdate({ target: schema.users.email, set: { name: account.name, role: account.role, ...(authId ? { authId } : {}) } });
}
const seededUsers = await db.select().from(schema.users);
const questionData = [
  { prompt: "It's Saturday and you have free time. What do you do?", order: 1, options: [["Build a tiny app", "💻", "developer"], ["Sketch a new idea", "🎨", "designer"], ["Explore a new place", "🧭", "data"], ["Organize a community project", "🤝", "business"]] },
  { prompt: "Pick a superpower for your future job.", order: 2, options: [["Make technology work", "⚙️", "developer"], ["See beautiful possibilities", "✨", "designer"], ["Spot hidden patterns", "🔎", "data"], ["Help others learn quickly", "📚", "educator"]] },
  { prompt: "Which team role sounds the most fun?", order: 3, options: [["Ship the clever solution", "🧑‍💻", "developer"], ["Shape how it feels", "🖍️", "designer"], ["Find what the numbers say", "📈", "data"], ["Bring everyone together", "🚀", "business"]] },
];
for (const question of questionData) { const [saved] = await db.insert(schema.quizQuestions).values({ prompt: question.prompt, order: question.order }).onConflictDoUpdate({ target: schema.quizQuestions.prompt, set: { order: question.order } }).returning(); for (const [label, emoji, careerTag] of question.options) await db.insert(schema.quizOptions).values({ questionId: saved.id, label, emoji, careerTag }).onConflictDoNothing(); }
const postData = [
  ["announcement", "Mee-Eain Learning Circle opens in Yangon", "A new peer-led learning circle begins this December.", "Join a welcoming weekly group for practical skills and shared projects.", "Yangon & online", "2026-12-06"],
  ["hackathon", "Mandalay Climate Tech Sprint", "Build small tools for a more resilient city.", "A two-day community sprint pairing learners with local mentors.", "Mandalay", "2026-12-12"],
  ["webinar", "Designing your first product portfolio", "A live portfolio workshop with ASEAN designers.", "Bring one project and leave with a clearer case study structure.", "Online · Myanmar time", "2026-12-19"],
  ["event", "Yangon Youth Tech Showcase", "Meet local builders and see what they are making.", "Demo tables, lightning talks, and an open networking hour.", "Yangon", "2027-01-09"],
  ["meetup", "Mandalay Python Study Jam", "Friendly Python practice for beginners.", "Pair programming exercises with volunteer mentors.", "Mandalay", "2027-01-16"],
  ["internship", "Junior Data Intern · Impact Labs", "A mentored internship supporting social projects.", "Help clean, explore, and explain datasets with a small team.", "Yangon · Hybrid", "2027-01-25"],
  ["volunteer", "Volunteer as a digital skills mentor", "Share an hour a week with a learner.", "Help learners build confidence with practical digital skills.", "Yangon & online", "2027-02-02"],
  ["hackathon", "ASEAN Green Code Weekend", "Collaborate across borders on climate ideas.", "Teams from Myanmar and the region prototype open solutions.", "Online", "2027-02-07"],
  ["webinar", "Getting started with responsible AI", "A practical introduction to AI literacy.", "Learn how to evaluate AI outputs and protect private information.", "Online", "2027-02-13"],
  ["event", "Community project night: build and share", "Bring a work in progress and get helpful feedback.", "An informal evening for makers, designers, and curious beginners.", "Yangon", "2027-02-20"],
] as const;
for (const [category, title, summary, body, location, date] of postData) await db.insert(schema.posts).values({ category, title, summary, body, location, startsAt: new Date(`${date}T10:00:00+06:30`), link: "#" }).onConflictDoNothing();
const courseData = [["Web Foundations", "Build accessible websites with HTML, CSS, and JavaScript.", "Beginner", 12], ["Python for Curious Minds", "Learn to solve everyday problems with Python.", "Beginner", 10], ["Product Design Basics", "Turn user needs into clear and thoughtful interfaces.", "Beginner", 8], ["Data Stories with Spreadsheets", "Clean and explain data with confidence.", "Intermediate", 9], ["Community Project Lab", "Plan and deliver a small project with a real team.", "All levels", 6]] as const;
for (const [title, description, level, lessonsCount] of courseData) { const brand = getCourseBrandMetadata(title, description); await db.insert(schema.courses).values({ title, description, level, lessonsCount, ...brand }).onConflictDoUpdate({ target: schema.courses.title, set: brand }); }
const achievementData = [["first-quiz", "First Quiz", "Completed your career scan.", "🧭"], ["first-contact", "First Contact", "Started a conversation through a bottle.", "💌"], ["first-course", "First Steps", "Enrolled in your first course.", "📚"], ["curious-mind", "Curious Mind", "Visited community activities.", "🔎"], ["community-builder", "Community Builder", "Shared a kind message.", "🌱"], ["level-up", "Level Up", "Earned 100 XP.", "⭐"]] as const;
for (const [key, title, description, emoji] of achievementData) await db.insert(schema.achievements).values({ key, title, description, emoji }).onConflictDoNothing();
const [bottleItem] = await db.insert(schema.items).values({ name: "Empty Bottle", emoji: "🍾", description: "A little vessel for a kind message." }).onConflictDoNothing().returning();
const savedBottle = bottleItem ?? (await db.select().from(schema.items).where(eq(schema.items.name, "Empty Bottle")).limit(1))[0];
for (const account of seededUsers.filter((person) => person.role === "user")) await db.insert(schema.userItems).values({ userId: account.id, itemId: savedBottle.id, quantity: 3 }).onConflictDoNothing();
const jobData = [["Junior Frontend Intern", "Bright Path Studio", "Yangon · Hybrid", "Internship"], ["Community Learning Assistant", "Mandalay Makers", "Mandalay", "Part-time"], ["Data Research Volunteer", "Open Impact Lab", "Remote", "Volunteer"], ["Web Developer Trainee", "Irrawaddy Digital", "Yangon", "Full-time"]] as const;
for (const [title, company, location, type] of jobData) await db.insert(schema.jobs).values({ title, company, location, type }).onConflictDoNothing();
const gameData = [["Code Quest", "Practice logic with bite-size puzzles."], ["Design Dash", "Explore visual design through quick challenges."], ["Data Detective", "Find the story hidden in a small dataset."]] as const;
for (const [title, description] of gameData) await db.insert(schema.games).values({ title, description }).onConflictDoNothing();
const [reportCount] = await db.select({ value: count() }).from(schema.reports);
if (reportCount.value === 0) for (let i = 0; i < 3; i++) { const reporter = seededUsers.find((user) => user.role === "user"); if (reporter) await db.insert(schema.reports).values({ reporterId: reporter.id, targetType: "post", targetId: `sample-${i + 1}`, reason: ["Broken registration link", "Event date needs confirmation", "Duplicate listing"][i] ?? "Content review requested" }); }
console.log("Mee-Eain sample data seeded.");
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Seeding failed.");
  process.exitCode = 1;
});
