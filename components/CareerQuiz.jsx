"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { buildThreeMonthPlan, questions, scoreCareerQuiz } from "../data/quizData";
import { saveCareerDiscoveryResult } from "@/lib/actions/user";
import { CareerRoadmapView } from "@/components/career-roadmap-view";

const PROGRESS_KEY = "mee_eain_quiz_progress";
const AUTH_KEY = "mee_eain_auth_user";
const PROFILE_KEY = "mee_eain_career_profile";
const isDevelopment = process.env.NODE_ENV !== "production";
const emptyAnswers = () => questions.map((question) => question.multiSelect ? [] : "");

function QuizProgress({ count, advanceStage = false }) {
  const percent = Math.round(count / questions.length * 100);
  const milestones = ["Explore", "Think", "Connect", "Create", "Launch"];
  const activeMilestone = Math.min(milestones.length - 1, Math.floor(Math.max(0, count - (advanceStage ? 0 : 1)) / 6));
  return <div className="cd-progress"><div className="cd-topline"><span>Question {count} of {questions.length}</span><span>{percent}% explored</span></div><div className="cd-track" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax={questions.length} aria-valuenow={count}><span style={{ width: `${percent}%` }} /></div><ol className="cd-milestones" aria-label="Career discovery journey" style={{ "--journey-width": `${percent * 0.82}%` }}>{milestones.map((milestone, index) => <li className="cd-milestone" data-state={index < activeMilestone ? "complete" : index === activeMilestone ? "current" : "upcoming"} key={milestone}><span className="cd-milestone-dot" aria-hidden="true">{index < activeMilestone ? "✓" : index + 1}</span><span className="cd-milestone-label">{milestone}</span></li>)}</ol></div>;
}

function HomeMascot() {
  return <div className="home-hero-cat cd-mascot" role="img" aria-label="Mee-Eain’s flying lantern cat mascot">{Array.from({ length: 9 }, (_, index) => <img className="home-hero-cat-frame" key={index} src={`/lantern-cat/lantern-cat-frame-${String(index + 1).padStart(2, "0")}.png`} alt="" aria-hidden="true" style={{ animationDelay: `${index * -0.11}s` }} />)}</div>;
}

/** @param {{ courses?: import("@/lib/matchStepResources").RoadmapCourse[], books?: import("@/lib/matchStepResources").RoadmapBook[], completedCourseIds?: string[] }} [props] */
export default function CareerQuiz({ courses = [], books = [], completedCourseIds = [] } = {}) {
  const router = useRouter();
  const [answers, setAnswers] = useState(emptyAnswers);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [transition, setTransition] = useState(null);
  const [resumeDraft, setResumeDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const current = questions[step];
  const plan = result ? buildThreeMonthPlan(result) : null;

  useEffect(() => {
    if (!result) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(PROFILE_KEY) || "{}");
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...saved, careerResult: result.primaryRole.name, topCareer: result.primaryRole.name, selectedCareer: result.primaryRole.name, quizResult: result, answers: result.answers, completionCount: result.completionCount, updatedAt: new Date().toISOString() }));
    } catch { /* The roadmap remains usable in this session without persistence. */ }
  }, [result]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const draft = JSON.parse(raw);
        const valid = draft?.version === 1 && Array.isArray(draft.answers) && draft.answers.length === questions.length && draft.answers.every((answer, index) => {
          const question = questions[index];
          if (question.multiSelect) return Array.isArray(answer) && answer.length <= question.maxSelections && answer.every((letter) => question.options.some((option) => option.letter === letter));
          return answer === "" || question.options.some((option) => option.letter === answer);
        });
        if (valid && draft.answers.some((answer) => Array.isArray(answer) ? answer.length > 0 : Boolean(answer))) {
          if (new URLSearchParams(window.location.search).get("resume") === "1") {
            const incomplete = draft.answers.findIndex((answer, index) => Array.isArray(answer) ? answer.length === 0 : !answer);
            if (incomplete === -1) setResult(scoreCareerQuiz(draft.answers));
            else {
              const savedStep = Number.isInteger(draft.step) ? Math.max(0, Math.min(draft.step, questions.length - 1)) : incomplete;
              setAnswers(draft.answers);
              setStep(Math.min(savedStep, incomplete));
            }
            setResumeDraft(null);
          } else setResumeDraft(draft);
        }
      }
    } catch {
      window.localStorage.removeItem(PROGRESS_KEY);
    }
  }, []);

  function persistProgress(nextAnswers, nextStep) {
    try { window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, answers: nextAnswers, step: nextStep, updatedAt: Date.now() })); }
    catch { setMessage("Quiz progress could not be saved in this browser."); }
  }

  function chooseAnswer(letter) {
    const nextAnswers = answers.map((answer, index) => {
      if (index !== step) return answer;
      if (!current.multiSelect) return letter;
      const selected = answer.includes(letter) ? answer.filter((item) => item !== letter) : letter === "G" ? [letter] : [...answer.filter((item) => item !== "G"), ...(answer.filter((item) => item !== "G").length < current.maxSelections ? [letter] : [])];
      return selected;
    });
    setAnswers(nextAnswers);
    persistProgress(nextAnswers, step);
    setMessage("");
  }

  function resumeQuiz() {
    const draft = resumeDraft;
    if (!draft) return;
    setAnswers(draft.answers);
    const incomplete = draft.answers.findIndex((answer, index) => Array.isArray(answer) ? answer.length === 0 : !answer);
    if (incomplete === -1) setResult(scoreCareerQuiz(draft.answers));
    else setStep(Math.min(incomplete, Math.max(0, Math.min(draft.step ?? incomplete, questions.length - 1))));
    setResumeDraft(null);
  }

  function resetProgress() {
    const fresh = emptyAnswers();
    setAnswers(fresh);
    setStep(0);
    setResult(null);
    setTransition(null);
    setResumeDraft(null);
    setMessage("");
    persistProgress(fresh, 0);
  }

  function jumpToUnanswered() {
    const index = answers.findIndex((answer, i) => Array.isArray(answer) ? answer.length === 0 : !answer);
    if (index < 0) return setMessage("All 30 questions are answered. You’re ready to see your result.");
    setStep(index);
    persistProgress(answers, index);
  }

  function next() {
    const currentAnswer = answers[step];
    if (Array.isArray(currentAnswer) ? currentAnswer.length === 0 : !currentAnswer) {
      setMessage("Choose an answer before moving on.");
      return;
    }
    const completed = step + 1;
    if ([6, 12, 18, 24].includes(completed)) {
      setTransition({ count: completed, checkpoint: completed === 12 || completed === 24 });
      persistProgress(answers, completed);
      setMessage("");
      return;
    }
    if (completed === questions.length) {
      setResult(scoreCareerQuiz(answers.slice(0, completed)));
      persistProgress(answers, completed - 1);
      setMessage("");
      return;
    }
    setStep(completed);
    persistProgress(answers, completed);
    setMessage("");
  }

  function continueAfterMilestone() {
    if (!transition) return;
    setStep(transition.count);
    persistProgress(answers, transition.count);
    setTransition(null);
  }

  function calculateAtCheckpoint() {
    if (!transition) return;
    setResult(scoreCareerQuiz(answers.slice(0, transition.count)));
    setTransition(null);
    setMessage("");
  }

  function demoFill() {
    const sample = questions.map((question, index) => question.multiSelect
      ? [question.options[index % question.options.length].letter, question.options[(index + 2) % question.options.length].letter]
      : question.options[(index * 3 + 1) % question.options.length].letter);
    setAnswers(sample);
    setStep(questions.length - 1);
    persistProgress(sample, questions.length - 1);
    setResult(scoreCareerQuiz(sample));
    setTransition(null);
    setMessage("");
  }

  async function saveAndContinue() {
    setSaving(true);
    setMessage("");
    try {
      const completedAnswers = answers.slice(0, result.completionCount);
      const savedResult = await saveCareerDiscoveryResult(completedAnswers);
      try {
        window.localStorage.setItem(AUTH_KEY, JSON.stringify(savedResult.profile));
        window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...savedResult.profile, quizResult: savedResult }));
        window.localStorage.setItem("mee_eain_quiz_result", JSON.stringify(savedResult));
      } catch {
        setMessage("Your Mee-Eain profile was saved, but this browser blocked local storage.");
      }
      if (result.completionCount === questions.length) {
        try { window.localStorage.removeItem(PROGRESS_KEY); } catch { /* The account save has already succeeded. */ }
      }
      setSaved(true);
      router.push("/app/dashboard/profile");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function retake() {
    resetProgress();
    setSaved(false);
    setResult(null);
  }

  function resumeRemaining() {
    if (!result || result.completionCount >= questions.length) return;
    const nextStep = result.completionCount;
    setStep(nextStep);
    setResult(null);
    setSaved(false);
    setTransition(null);
    setMessage("");
    persistProgress(answers, nextStep);
  }

  const styles = <style>{`
    .career-discovery{--cd-ink:#edf4ff;--cd-muted:#a6b8d2;--cd-line:#2b4365;--cd-green:#8af75d;--cd-blue:#83c8ff;color:var(--cd-ink);max-width:1040px;margin:0 auto;padding:clamp(14px,4vw,40px);font-family:inherit}
    .career-discovery *{box-sizing:border-box}.cd-shell{border:1px solid var(--cd-line);border-radius:16px;padding:clamp(18px,3vw,32px);background:linear-gradient(145deg,#111f35,#0b1424);box-shadow:0 18px 55px #0003}.cd-kicker{margin:0 0 8px;color:var(--cd-green);font:700 11px/1.5 ui-monospace,monospace;letter-spacing:.13em;text-transform:uppercase}.cd-heading{margin:0;color:var(--cd-ink);font-size:clamp(25px,4vw,38px);line-height:1.2}.cd-copy{margin:9px 0 22px;color:var(--cd-muted);line-height:1.65}.cd-topline{display:flex;justify-content:space-between;gap:12px;color:var(--cd-muted);font-size:13px;margin:0 0 9px}.cd-track{height:8px;overflow:hidden;border-radius:99px;background:#24344d}.cd-track>span{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--cd-green),var(--cd-blue));transition:width .2s}.cd-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:22px 0}.cd-tab,.cd-button{font-family:inherit;cursor:pointer}.cd-tab{min-height:43px;padding:8px 5px;border:1px solid var(--cd-line);border-radius:9px;background:#0d192b;color:var(--cd-muted);font-size:12px;font-weight:650}.cd-tab[aria-current=true]{border-color:var(--cd-green);background:#173025;color:#eaffdf}.cd-part{margin:0 0 7px;color:var(--cd-blue);font-size:13px;font-weight:700}.cd-question{margin:0 0 9px;font-size:clamp(18px,3vw,24px);line-height:1.4}.cd-multi-note{margin:0 0 15px;color:var(--cd-muted);font-size:12px}.cd-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.cd-option{display:flex;align-items:flex-start;gap:11px;min-height:68px;padding:14px;border:1px solid var(--cd-line);border-radius:10px;background:#0d192b;color:var(--cd-ink);cursor:pointer;transition:border-color .15s,background .15s}.cd-option:hover{border-color:#607ea5}.cd-option[data-selected=true]{border-color:var(--cd-green);background:#132a24}.cd-option input{width:18px;height:18px;flex:none;margin:2px 0 0;accent-color:var(--cd-green)}.cd-letter{display:inline-grid;width:24px;height:24px;flex:none;place-items:center;border:1px solid #425c7e;border-radius:7px;color:var(--cd-blue);font:700 12px ui-monospace,monospace}.cd-option-text{font-size:14px;line-height:1.5}.cd-actions,.cd-action-group,.cd-result-actions{display:flex;flex-wrap:wrap;gap:9px}.cd-actions{justify-content:space-between;margin-top:21px}.cd-button{min-height:42px;padding:10px 14px;border:1px solid #587295;border-radius:9px;background:#13233a;color:var(--cd-ink);font-size:13px;font-weight:650}.cd-button:hover:not(:disabled){background:#1a2f4d}.cd-button:disabled{opacity:.5;cursor:not-allowed}.cd-primary{border-color:var(--cd-green);background:var(--cd-green);color:#10220c}.cd-primary:hover:not(:disabled){background:#a5ff7f}.cd-status{margin:13px 0 0;color:#ffe18a;font-size:13px}.cd-dev{float:right;border:0;background:transparent;color:#89a7c9;font-family:inherit;font-size:11px;font-weight:600;text-decoration:underline;text-underline-offset:3px}.cd-resume{margin:14px 0 20px;padding:15px;border:1px solid #506c91;border-radius:11px;background:#12213a}.cd-resume-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:11px}.cd-section{margin-top:24px;padding-top:19px;border-top:1px solid var(--cd-line)}.cd-section h2{margin:0 0 11px;font-size:17px}.cd-role-title{font-size:clamp(23px,4vw,34px);margin:3px 0 6px}.cd-match{display:inline-block;padding:6px 10px;border:1px solid #5a794c;border-radius:99px;background:#14251b;color:#dfffce;font-weight:700;font-size:13px}.cd-result-reason{max-width:760px;color:#ccdaec;line-height:1.6}.cd-chips,.cd-role-grid,.cd-plan-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.cd-chip,.cd-role-card,.cd-plan-card{padding:12px;border:1px solid var(--cd-line);border-radius:9px;background:#0d192b}.cd-role-card strong{display:flex;justify-content:space-between;gap:10px}.cd-role-card small{color:var(--cd-blue)}.cd-role-card p,.cd-plan-card p{margin:7px 0 0;color:var(--cd-muted);font-size:13px;line-height:1.5}.cd-plan-card h3{margin:0;font-size:14px}.cd-plan-card p b{color:var(--cd-ink)}.cd-list{margin:0;padding-left:20px;color:#d6e3f4;line-height:1.8}.cd-result-actions{margin-top:24px}.cd-note{font-size:11px;color:var(--cd-muted);line-height:1.6}
    .cd-button:focus-visible,.cd-tab:focus-visible,.cd-option:focus-within{outline:3px solid var(--cd-blue);outline-offset:3px}@media(max-width:650px){.career-discovery{padding:12px}.cd-options,.cd-chips,.cd-role-grid,.cd-plan-grid{grid-template-columns:1fr}.cd-tabs{gap:4px}.cd-tab{font-size:10px}.cd-actions{align-items:stretch}.cd-action-group{width:100%}.cd-action-group:last-child{justify-content:flex-end}.cd-button{flex:1}.cd-dev{float:none;margin-top:12px}}@media(prefers-reduced-motion:reduce){.career-discovery *{transition:none!important}}
    .career-discovery{--cd-ink:#f4f5fb;--cd-muted:#aab9d0;--cd-line:#2a4168;--cd-green:#8af75d;--cd-blue:#83c8ff;max-width:none;min-height:calc(100vh - 76px);padding:clamp(36px,6vw,72px) clamp(16px,5vw,64px);color:var(--cd-ink);background-color:#080d1b;background-image:radial-gradient(#9eb7df16 .8px,transparent .8px),linear-gradient(90deg,#94a3b808 1px,transparent 1px),linear-gradient(#94a3b808 1px,transparent 1px),radial-gradient(ellipse at 50% 0,#1b31553d,transparent 60%);background-size:28px 28px,32px 32px,32px 32px,auto}
    .cd-shell{max-width:1040px;margin:0 auto;border-color:#29416a;border-radius:9px;background:linear-gradient(145deg,#111c31,#0b1424);box-shadow:0 14px 38px #0005}
    .cd-heading,.cd-question,.cd-role-title{font-family:var(--font-pixel),var(--font-mono),monospace;font-weight:400;letter-spacing:.015em;text-transform:uppercase;text-shadow:0 3px 0 #202b47}
    .cd-heading{font-size:clamp(17px,2.5vw,24px);line-height:1.8}.cd-question{font-size:clamp(12px,1.7vw,16px);line-height:1.9}.cd-role-title{font-size:clamp(15px,2vw,20px);line-height:1.8}
    .cd-tab,.cd-option,.cd-role-card,.cd-plan-card,.cd-chip{border-color:#30476d;background:#101a2c;color:#e6edf8}
    .cd-tab[aria-current=true]{border-color:#b7ff9e;background:#66e92f;color:#10210c;box-shadow:0 0 14px #62ec3c38}.cd-option[data-selected=true]{border-color:#8af75d;background:#13251a;color:#f4f5fb;box-shadow:inset 0 0 0 1px #8af75d2b}
    .cd-tab:hover,.cd-option:hover{border-color:#6de93d}.cd-track{background:#24334d}.cd-track>span{background:linear-gradient(90deg,#67e82e,#83c8ff)}
    .cd-letter{border-color:#425675;background:#15233b;color:var(--cd-blue)}.cd-option input{accent-color:#8af75d}
    .cd-button{border-color:#3b537a;background:#13233a;color:#d4deed}.cd-button:hover:not(:disabled){background:#172640}
    .cd-primary{border-color:#8af75d;background:#67e82e;color:#10220b;box-shadow:0 4px 16px #53e63130}.cd-primary:hover:not(:disabled){background:#78f044}
    .cd-status{color:#ffd17b}.cd-resume{border-color:#30476d;background:#101a2c}.cd-match{border-color:#256534;background:#10291e;color:#8af75d}
    .cd-result-reason,.cd-role-card p,.cd-plan-card p,.cd-note,.cd-list{color:#aab9d0}.cd-role-card small{color:#8af75d}.cd-plan-card p b{color:#f4f5fb}
    .cd-section{border-top-color:#273754}.cd-dev{color:#91a4c1}.cd-button:focus-visible,.cd-tab:focus-visible,.cd-option:focus-within{outline-color:#83c8ff}
    @media(max-width:736px){.career-discovery{padding:28px 16px}}
    .cd-progress{margin:0 0 22px}.cd-track{height:10px}.cd-track>span{transition:width .55s cubic-bezier(.22,1,.36,1)}
    .cd-milestones{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;margin:18px 0 0;padding:0;list-style:none}.cd-milestones:before,.cd-milestones:after{position:absolute;top:14px;left:9%;height:4px;border-radius:999px;content:""}.cd-milestones:before{right:9%;background:#293c59}.cd-milestones:after{width:var(--journey-width,0%);background:linear-gradient(90deg,#67e82e,#83c8ff);transition:width .45s ease}.cd-milestone{position:relative;z-index:1;display:flex;align-items:center;flex-direction:column;gap:7px;color:#8294b0;font-size:11px}.cd-milestone-dot{display:grid;width:32px;height:32px;place-items:center;border:3px solid #405979;border-radius:50%;background:#101a2a;color:#a9bad2;font-weight:800;transition:all .25s}.cd-milestone[data-state=complete] .cd-milestone-dot{border-color:#8af75d;background:#8af75d;color:#12220f}.cd-milestone[data-state=current] .cd-milestone-dot{border-color:#83c8ff;background:#10243b;color:#fff;box-shadow:0 0 0 5px #83c8ff25,0 0 22px #83c8ff55}.cd-milestone[data-state=current] .cd-milestone-label,.cd-milestone[data-state=complete] .cd-milestone-label{color:#e9f2ff;font-weight:700}
    .cd-milestone-card{max-width:760px;margin:0 auto;padding:clamp(24px,5vw,44px);border:1px solid #36527d;border-radius:12px;background:radial-gradient(ellipse at 50% 0,#1c3154 0%,transparent 58%),linear-gradient(145deg,#111c31,#0b1424);box-shadow:0 16px 44px #0006;text-align:center;animation:cd-milestone-in .42s cubic-bezier(.22,1,.36,1) both}
    .cd-mascot-wrap{position:relative;width:max-content;margin:0 auto 12px;animation:cd-bob 2.3s ease-in-out infinite}.cd-mascot{position:relative!important;inset:auto!important;display:block;width:clamp(150px,24vw,220px)!important;aspect-ratio:407/340;margin:0 auto!important;transform:none!important;filter:drop-shadow(0 8px 20px #0007)}.cd-mascot-spark{position:absolute;color:#8af75d;font-size:22px;animation:cd-spark 1.8s ease-in-out infinite}.cd-mascot-spark.one{top:5px;right:-8px}.cd-mascot-spark.two{bottom:10px;left:-15px;animation-delay:.6s}.cd-mascot-speech{display:inline-block;margin:0 0 8px;padding:7px 12px;border:1px solid #3b597f;border-radius:14px 14px 14px 3px;background:#172a43;color:#d9edff;font-size:12px;font-weight:700}
    .cd-milestone-title{margin:10px 0;color:#f4f5fb;font-family:var(--font-pixel),var(--font-mono),monospace;font-size:clamp(15px,2.4vw,22px);font-weight:400;line-height:1.8;text-shadow:0 3px #202b47}
    .cd-milestone-copy{max-width:560px;margin:0 auto;color:#c4cee1;font-size:15px;line-height:1.7}.cd-milestone-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:24px}
    .cd-depth-badge{display:inline-flex;align-items:center;gap:7px;margin:3px 0 12px;padding:6px 10px;border:1px solid #36527d;border-radius:999px;background:#101a2c;color:#b8c8df;font:600 11px var(--font-mono),monospace}.cd-depth-badge strong{color:#8af75d}
    @keyframes cd-milestone-in{from{opacity:0;transform:translateY(12px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes cd-bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-8px) rotate(2deg)}}@keyframes cd-spark{0%,100%{transform:scale(.8) rotate(-10deg);opacity:.55}50%{transform:scale(1.18) rotate(12deg);opacity:1}}
    @media(max-width:650px){.cd-milestone-card{padding:22px 16px}.cd-milestone-actions{flex-direction:column}.cd-milestone-actions .cd-button{width:100%}.cd-milestone-label{font-size:9px}.cd-milestone-dot{width:28px;height:28px}.cd-milestones:before,.cd-milestones:after{top:12px}}
    @media(prefers-reduced-motion:reduce){.cd-milestone-card,.cd-mascot-wrap,.cd-mascot-spark{animation:none}.cd-track>span,.cd-milestone-dot,.cd-milestones:after{transition:none}}
  `}</style>;

  if (resumeDraft) return <main className="career-discovery">{styles}<section className="cd-shell"><p className="cd-kicker">Mee-Eain · Career discovery</p><h1 className="cd-heading">Resume your quiz?</h1><p className="cd-copy">Saved progress: {resumeDraft.answers.filter((answer) => Array.isArray(answer) ? answer.length > 0 : Boolean(answer)).length} of 30 questions answered.</p><div className="cd-resume-actions"><button className="cd-button cd-primary" onClick={resumeQuiz}>Resume Quiz</button><button className="cd-button" onClick={resetProgress}>Reset Progress</button></div></section></main>;

  if (transition) return <main className="career-discovery">{styles}<QuizProgress count={transition.count} advanceStage /><section className="cd-milestone-card" aria-live="polite"><div className="cd-mascot-wrap"><span className="cd-mascot-spark one" aria-hidden="true">✦</span><HomeMascot /><span className="cd-mascot-spark two" aria-hidden="true">✧</span></div><p className="cd-mascot-speech">{transition.count === 12 || transition.count === 24 ? "Psst… your discovery is taking shape!" : "You’re doing amazing! ✨"}</p><p className="cd-kicker">{transition.checkpoint ? "Choose your next step" : "Stage unlocked"}</p><h1 className="cd-milestone-title">{transition.count === 6 ? "Great start!" : transition.count === 12 ? "Great job! You’ve unlocked the next stage." : transition.count === 18 ? "Awesome momentum!" : "Amazing progress!"}</h1><p className="cd-milestone-copy">{transition.count === 6 ? "You’ve completed the first six questions. Your journey is off to a bright start—let’s keep going!" : transition.count === 12 ? "Would you like to pause and see a quick discovery, or continue for a more accurate match?" : transition.count === 18 ? "You’re building a clear picture of your strengths. Ready for the next stage?" : "You can finish the final six questions for your most complete result, or see your discovery now."}</p><div className="cd-milestone-actions">{transition.checkpoint ? <><button className="cd-button cd-primary" onClick={continueAfterMilestone}>{transition.count === 12 ? "Continue Quiz (More Accurate Results)" : "Finish Final 6 Questions (100% Full Accuracy)"}</button><button className="cd-button" onClick={calculateAtCheckpoint}>Calculate Results Now ({transition.count}/30 Answered)</button></> : <button className="cd-button cd-primary" onClick={continueAfterMilestone}>Next Stage →</button>}</div></section></main>;

  if (result) return <main className="career-discovery">{styles}<section className="cd-shell" aria-labelledby="cd-result-heading"><p className="cd-kicker">Career Discovery · Your report</p><h1 className="cd-heading" id="cd-result-heading">Your best-fit path</h1><span className="cd-depth-badge">Based on <strong>{result.completionCount}/30 {result.depthLabel}</strong></span><h2 className="cd-role-title">{result.primaryRole.name}</h2><span className="cd-match">{result.primaryRole.matchPercent}% match</span><p className="cd-result-reason">{result.primaryRole.reason}{result.goal ? ` Your goal of ${result.goal === "A" ? "landing a role" : result.goal === "B" ? "building practical skills" : result.goal === "C" ? "pursuing specialized training" : "exploring career options"} shaped this recommendation.` : " Answer the remaining questions to personalize your career plan further."}</p>
    <section className="cd-section"><h2>Core skills to master</h2><div className="cd-chips">{result.primaryRole.skills.map((skill) => <span className="cd-chip" key={skill}>{skill}</span>)}</div></section>
    <section className="cd-section" aria-label="Your interactive career roadmap"><h2>Your job-ready roadmap</h2><p className="cd-note">Your result has been saved on this device. Mark quests complete as you build your skills; this path will also appear on your profile.</p><CareerRoadmapView careerName={result.primaryRole.name} quizResult={result} alternatives={result.alternatives.map((role) => role.name)} courses={courses} books={books} completedCourseIds={completedCourseIds}/></section>
    <section className="cd-section"><h2>Top 4 alternative career roles</h2><div className="cd-role-grid">{result.alternatives.map((role) => <article className="cd-role-card" key={role.name}><strong>{role.name}<small>{role.matchPercent}%</small></strong><p>{role.reason}</p></article>)}</div></section>
    <section className="cd-section"><h2>Identified strengths</h2><ul className="cd-list">{result.strengths.map((strength) => <li key={strength}>{strength}</li>)}</ul><h2 style={{ marginTop: 18 }}>Skills you already have</h2>{result.existingSkills.length ? <ul className="cd-list">{result.existingSkills.map((skill) => <li key={skill}>{skill}</li>)}</ul> : <p className="cd-note">You marked that you’re still learning. Your next skills are a good place to start.</p>}<h2 style={{ marginTop: 18 }}>Recommended next skills to learn</h2><ul className="cd-list">{result.primaryRole.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul></section>
    {result.completionCount === questions.length ? <><section className="cd-section"><h2>Your 3-month plan · about {plan.weeklyHours} hours each week</h2><div className="cd-plan-grid">{plan.months.map((month) => <article className="cd-plan-card" key={month.month}><h3>Month {month.month}</h3><p>{month.focus}</p><p><b>Deliverable:</b> {month.deliverable}</p></article>)}</div></section><p className="cd-note">Your plan is shaped around your goal: {plan.goal}. Adjust the weekly pace as needed.</p></> : <p className="cd-note">Complete the remaining questions to unlock a study plan tailored to your goal and weekly learning time.</p>}
    {result.completionCount < questions.length && <section className="cd-section cd-finish-later"><h2>Want to answer the rest later?</h2><p className="cd-note">Your discovery is ready to save now. Your progress is kept on this device, so you can return and finish the unanswered questions whenever you’re ready.</p><button className="cd-button" onClick={resumeRemaining} disabled={saving}>Continue unanswered questions →</button></section>}
    <div className="cd-result-actions"><button className="cd-button cd-primary" onClick={saveAndContinue} disabled={saving || saved}>{saving ? "Saving profile…" : saved ? "Saved" : "Save & Open in Profile →"}</button><button className="cd-button" onClick={retake} disabled={saving}>Retake Quiz</button></div>{message && <p className="cd-status" role="status">{message}</p>}</section></main>;

  return <main className="career-discovery">{styles}<section className="cd-shell" aria-labelledby="cd-heading"><QuizProgress count={step + 1} /><button className="cd-button cd-dev" type="button" onClick={demoFill} hidden={!isDevelopment}>Demo Auto-Fill (Dev Only)</button><p className="cd-kicker">Mee-Eain · Career discovery</p><h1 className="cd-heading" id="cd-heading">Find a tech career that fits you</h1><p className="cd-copy">Answer 30 questions to explore your strengths, career matches, and a practical three-month learning plan.</p><h2 className="cd-question">{current.text}</h2>{current.multiSelect && <p className="cd-multi-note">Choose up to {current.maxSelections} options.</p>}<div className="cd-options" role={current.multiSelect ? "group" : "radiogroup"} aria-label={`Question ${current.number} options`}>{current.options.map((option) => { const checked = current.multiSelect ? answers[step].includes(option.letter) : answers[step] === option.letter; return <label className="cd-option" data-selected={checked} key={option.letter}><input type={current.multiSelect ? "checkbox" : "radio"} name={`career-question-${current.number}`} value={option.letter} checked={checked} onChange={() => chooseAnswer(option.letter)} /><span className="cd-letter">{option.letter}</span><span className="cd-option-text">{option.text}</span></label>; })}</div><div className="cd-actions"><div className="cd-action-group"><button className="cd-button" onClick={() => { const previous = Math.max(0, step - 1); setStep(previous); persistProgress(answers, previous); }} disabled={step === 0}>← Back</button><button className="cd-button" onClick={jumpToUnanswered}>Jump to unanswered</button></div><div className="cd-action-group"><button className="cd-button cd-primary" onClick={next}>{step === 29 ? "See my results →" : "Next →"}</button></div></div>{message && <p className="cd-status" role="status">{message}</p>}<p className="cd-note">Your answers save automatically on this device. You can return to this quiz later.</p></section></main>;
}
