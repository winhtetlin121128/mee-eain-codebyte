import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { quizOptions, quizQuestions } from "@/db/schema";
import { Quiz } from "@/components/quiz";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function QuizPage() { const user = await requireRole("user"); if (user.quizCompleted) return <main className="container"><p>You have already completed the career scan.</p><a className="button" href="/app">Continue to Explore</a></main>; const db = getDb(); const questions = await db.select().from(quizQuestions).orderBy(asc(quizQuestions.order)); const options = await db.select().from(quizOptions); return <Quiz questions={questions.map((question) => ({ ...question, options: options.filter((option) => option.questionId === question.id) }))} />; }
