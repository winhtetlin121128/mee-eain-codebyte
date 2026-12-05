"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const PROGRESS_KEY = "mee_eain_quiz_progress";
const QUESTION_COUNT = 30;

export function QuizResumeProfileCard() {
  const [resumeQuestion, setResumeQuestion] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      if (!raw) return;
      const progress = JSON.parse(raw);
      if (progress?.version !== 1 || !Array.isArray(progress.answers) || progress.answers.length !== QUESTION_COUNT) return;
      const isAnswered = (answer: unknown) => Array.isArray(answer) ? answer.length > 0 : typeof answer === "string" && answer.length > 0;
      const firstUnanswered = progress.answers.findIndex((answer: unknown) => !isAnswered(answer));
      if (firstUnanswered < 0) return;
      const savedStep = Number.isInteger(progress.step) ? Math.max(0, Math.min(progress.step, QUESTION_COUNT - 1)) : firstUnanswered;
      setResumeQuestion(Math.min(savedStep, firstUnanswered) + 1);
    } catch {
      window.localStorage.removeItem(PROGRESS_KEY);
    }
  }, []);

  if (resumeQuestion === null) return null;

  return <>
    <style>{`
      .quiz-resume-profile-card{border:1px solid #3c5d85;background:radial-gradient(ellipse at 100% 0,#1d3554 0%,transparent 62%),linear-gradient(145deg,#111f35,#0b1424);color:#edf4ff}
      .quiz-resume-profile-card .profile-section-kicker{color:#8af75d}
      .quiz-resume-profile-card h2{margin:7px 0;color:#f4f5fb;font-size:19px}
      .quiz-resume-profile-card p{margin:0 0 14px;color:#aab9d0;font-size:13px;line-height:1.6}
      .quiz-resume-profile-link{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;border:1px solid #8af75d;border-radius:8px;background:#67e92f;color:#10210c;font-size:13px;font-weight:750;text-decoration:none;transition:transform .16s ease,background .16s ease}
      .quiz-resume-profile-link:hover{transform:translateY(-2px);background:#82f250}
      .quiz-resume-profile-link:focus-visible{outline:3px solid #83c8ff;outline-offset:3px}
      @media(prefers-reduced-motion:reduce){.quiz-resume-profile-link{transition:none}}
    `}</style>
    <section className="profile-sidebar-card quiz-resume-profile-card" aria-labelledby="resume-career-quiz-title">
      <span className="profile-section-kicker">YOUR CAREER DISCOVERY</span>
      <h2 id="resume-career-quiz-title">Pick up where you left off</h2>
      <p>Your answers are saved. Continue at Question {resumeQuestion} and finish your career discovery when you’re ready.</p>
      <Link className="quiz-resume-profile-link" href="/app/quiz?resume=1">Continue unanswered questions <span aria-hidden="true">→</span></Link>
    </section>
  </>;
}
