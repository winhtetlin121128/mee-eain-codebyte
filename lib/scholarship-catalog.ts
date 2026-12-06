import { count } from "drizzle-orm";
import workbookRecords from "@/data/scholarships.json";
import type { ApplicationStep } from "@/db/schema";
import type { getDb } from "@/db";
import { scholarships } from "@/db/schema";

type WorkbookRow = { title: string; country: string; degreeLevel: string; itRelevance: string; fundingCoverage: string; deadlineNote: string; officialUrl: string };
const applicationSteps: ApplicationStep[] = [
  { title: "Confirm eligibility", detail: "Check the official page for nationality, age, academic, and programme-specific requirements." },
  { title: "Choose an eligible IT programme", detail: "Verify your chosen computer science or technology programme is included in this scholarship call." },
  { title: "Prepare your documents", detail: "Gather transcripts, certificates, CV, personal statement, and language results required by the official application." },
  { title: "Request recommendations", detail: "Ask referees early and give them your goals, achievements, and submission deadline." },
  { title: "Submit and track", detail: "Apply through the official link before the programme deadline, save confirmation, and check for follow-up requests." },
];

function pickFunding(text: string) {
  if (/fully funded|full scholarship|government[- ]funded|tuition.{0,20}living/i.test(text)) return "Fully Funded";
  if (/partial|stipend|allowance|living costs/i.test(text)) return "Partial / Stipend";
  return "Tuition Waiver";
}
function pickSkills(row: WorkbookRow) {
  const source = `${row.title} ${row.itRelevance}`.toLowerCase();
  if (/ai|artificial intelligence|machine learning|data science/i.test(source)) return ["Python", "Data Analysis"];
  if (/cyber|security|network/i.test(source)) return ["Networking", "Linux"];
  if (/software|program|computer science|information technology|it\/cs|web/i.test(source)) return ["Programming Fundamentals", "Problem Solving"];
  return ["Programming Fundamentals", "Academic Readiness"];
}
function pickTags(row: WorkbookRow) {
  const text = `${row.title} ${row.itRelevance}`.toLowerCase();
  const tags = ["CS & Tech"];
  if (/ai|machine learning|data science/i.test(text)) tags.push("AI & Data");
  if (/cyber|security|network/i.test(text)) tags.push("Cybersecurity");
  if (/bachelor|undergraduate/i.test(row.degreeLevel)) tags.push("Undergraduate");
  if (/master/i.test(row.degreeLevel)) tags.push("Master's");
  return tags;
}
function pickStatus(note: string) {
  if (/rolling|throughout the year|open throughout|no fixed deadline/i.test(note)) return "Rolling";
  // The workbook preserves annual call notes; treat dated future calls as upcoming unless a current call is explicit.
  if (/2027 call: 1 dec 2026/i.test(note)) return "Open Now";
  return "Upcoming";
}
function host(url: string) { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return null; } }

export function getWorkbookScholarships() {
  return (workbookRecords as WorkbookRow[]).map((row) => {
    const domain = host(row.officialUrl);
    const skills = pickSkills(row);
    return {
      title: row.title.trim(), organization: domain ?? row.country, logoUrl: domain ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128` : null,
      domain, location: row.country || "Global", region: row.country || "Global", degreeLevel: row.degreeLevel || "Any", fundingType: pickFunding(row.fundingCoverage),
      itRelevance: row.itRelevance, tags: pickTags(row), requiredSkills: skills, recommendedLevel: /phd|doctoral/i.test(row.degreeLevel) ? "Advanced" : /master/i.test(row.degreeLevel) ? "Intermediate" : "Beginner",
      deadline: row.deadlineNote || "Check official site", status: pickStatus(row.deadlineNote), applyUrl: row.officialUrl, description: `${row.itRelevance} Funding: ${row.fundingCoverage}. Check the official site for current eligibility and dates.`,
      whatToImprove: skills.map((skill) => `Build evidence in ${skill} through a small project, course, or portfolio entry.`), applicationSteps, isOpen: true,
    };
  });
}

export async function seedWorkbookScholarships(db: ReturnType<typeof getDb>) {
  const [current] = await db.select({ value: count() }).from(scholarships);
  if (Number(current?.value ?? 0) > 0) return;
  await db.insert(scholarships).values(getWorkbookScholarships()).onConflictDoNothing();
}
