import { redirect } from "next/navigation";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function AppPage() { const user = await requireRole("user"); redirect(user.quizCompleted ? "/app/activities" : "/app/quiz"); }
