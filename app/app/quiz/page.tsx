import CareerQuiz from "@/components/CareerQuiz";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function QuizPage() { await requireRole("user"); return <CareerQuiz />; }
