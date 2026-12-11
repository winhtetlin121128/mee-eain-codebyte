import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { jobs, opportunityApplications, opportunityChecklists, scholarships, users } from "@/db/schema";
import { OpportunityHub } from "@/components/opportunity-hub";
import { requireRole } from "@/lib/guards";
import { seedWorkbookScholarships } from "@/lib/scholarship-catalog";

const legacyJobSteps = [
  { title: "Check the role requirements", detail: "Compare the role description with your experience and confirm the location and work mode." },
  { title: "Prepare your CV and portfolio", detail: "Tailor your CV and include links to projects that demonstrate the requested skills." },
  { title: "Write a focused introduction", detail: "Explain why this role interests you and connect your experience to its requirements." },
  { title: "Apply and follow up", detail: "Use the company’s official application instructions and save the confirmation." },
];

export async function opportunityPage(initialType: "scholarship" | "job") {
  const user = await requireRole("user");
  const db = getDb();
  await seedWorkbookScholarships(db);
  const [profile] = await db.select({ profileSkills: users.profileSkills, careerResult: users.careerResult }).from(users).where(eq(users.id, user.id)).limit(1);
  const [scholarshipRows, jobRows, checklistRows, applicationRows] = await Promise.all([
    db.select().from(scholarships), db.select().from(jobs),
    db.select().from(opportunityChecklists).where(eq(opportunityChecklists.userId, user.id)),
    db.select({ opportunityType: opportunityApplications.opportunityType, opportunityId: opportunityApplications.opportunityId }).from(opportunityApplications).where(eq(opportunityApplications.userId, user.id)),
  ]);
  const scholarshipItems = scholarshipRows.map((row) => ({ ...row, workMode: "Global", roleType: undefined }));
  const jobItems = jobRows.map((row) => ({ ...row, applicationSteps: row.applicationSteps?.length ? row.applicationSteps : legacyJobSteps, organization: row.company, roleType: row.type, degreeLevel: undefined, fundingType: undefined, itRelevance: undefined, whatToImprove: undefined }));
  const checklistState = Object.fromEntries(checklistRows.map((row) => [`${row.opportunityType}:${row.opportunityId}`, row.completedSteps]));
  const initialApplications = applicationRows.map((row) => `${row.opportunityType}:${row.opportunityId}`);
  return <OpportunityHub scholarships={scholarshipItems} jobs={jobItems} initialType={initialType} initialSkills={[...(profile?.profileSkills ?? []), profile?.careerResult ?? ""]} checklistState={checklistState} initialApplications={initialApplications} applicantName={user.name} applicantEmail={user.email} />;
}
