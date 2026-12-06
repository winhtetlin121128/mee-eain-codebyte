"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CourseIcon } from "@/components/course-icon";
import { MeeEainMascot } from "@/components/mee-eain-mascot";
import { RoadmapStepResources } from "@/components/roadmap-step-resources";
import { getCareerRoadmap, learningStageLabels } from "@/data/careerRoadmaps.js";
import type { RoadmapBook, RoadmapCourse, RoadmapLearningStyle } from "@/lib/matchStepResources";
import { getResourcesForStep } from "@/lib/matchStepResources";
import styles from "@/components/career-roadmap.module.css";

const PROFILE_KEY = "mee_eain_career_profile";
const ROADMAP_KEY = "mee_eain_roadmap_progress";

type QuizResult = { primaryRole?: { name?: string }; alternatives?: Array<{ name?: string }>; answers?: Record<string, string | string[]>; completionCount?: number };
type StoredProfile = { careerResult?: string; topCareer?: string; selectedCareer?: string; learningStyle?: string; experienceLevel?: string; currentLearningStage?: string | number; answers?: Record<string, string | string[]> | string[]; quizResult?: QuizResult; [key: string]: unknown };
type ProgressRecord = { manual?: Record<string, boolean>; autoCompletedIds?: string[]; updatedAt?: string };
type RoadmapProgress = { version: number; careers: Record<string, ProgressRecord> };

function readJson<T>(key: string, fallback: T): T {
  try { const value = window.localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}

function getAnswers(profile?: StoredProfile, result?: QuizResult) {
  const answers = profile?.answers ?? profile?.quizResult?.answers ?? result?.answers;
  if (Array.isArray(answers)) return { ...(answers[1] ? { "2": answers[1] as string } : {}) };
  return answers ?? {};
}

function getExperienceStage(profile?: StoredProfile, result?: QuizResult) {
  const explicit = `${profile?.experienceLevel ?? ""} ${profile?.currentLearningStage ?? ""}`.toLowerCase();
  if (/(job.?ready|advanced|professional|senior)/.test(explicit)) return 5;
  if (/(specialist|intermediate|stage\s*3)/.test(explicit)) return 3;
  if (/(builder|stage\s*2)/.test(explicit)) return 2;
  const answer = getAnswers(profile, result)["2"];
  if (answer === "E") return 3;
  if (["B", "C", "D"].includes(String(answer))) return 2;
  if (answer === "A") return 1;
  return 1;
}

function displayStage(stage: number) {
  const label = learningStageLabels[Math.max(0, Math.min(4, stage - 1))];
  return `Stage ${stage}: ${label}`;
}

export function CareerRoadmapView({
  careerName,
  quizResult,
  alternatives = [],
  courses,
  books,
  completedCourseIds = [],
  compact = false,
}: {
  careerName?: string | null;
  quizResult?: QuizResult | null;
  alternatives?: string[];
  courses: RoadmapCourse[];
  books: RoadmapBook[];
  completedCourseIds?: string[];
  compact?: boolean;
}) {
  const [profile, setProfile] = useState<StoredProfile>({});
  const [selectedCareer, setSelectedCareer] = useState(careerName || quizResult?.primaryRole?.name || "");
  const [manual, setManual] = useState<Record<string, boolean>>({});
  const [learningStyle, setLearningStyle] = useState<RoadmapLearningStyle>("both");
  const [experienceStage, setExperienceStage] = useState(1);
  const [hydrated, setHydrated] = useState(false);
  const [celebration, setCelebration] = useState("");

  const [savedAlternatives, setSavedAlternatives] = useState<string[]>([]);
  const careerChoices = useMemo(() => [...new Set([careerName, quizResult?.primaryRole?.name, ...alternatives, ...savedAlternatives, ...(quizResult?.alternatives?.map((role) => role.name) ?? [])].filter((name): name is string => Boolean(name)))], [careerName, quizResult, alternatives, savedAlternatives]);
  const roadmap = useMemo(() => getCareerRoadmap(selectedCareer || "Technology Professional"), [selectedCareer]);
  const automatic = useMemo(() => {
    const ids: string[] = [];
    const reasons: Record<string, string> = {};
    for (const step of roadmap.steps) {
      if (step.stageNumber < experienceStage) {
        ids.push(step.id);
        reasons[step.id] = "Auto-completed via your current level";
        continue;
      }
      const matched = getResourcesForStep(step, courses, books, learningStyle).resources;
      if (matched.some((resource) => resource.kind === "course" && completedCourseIds.includes(resource.course.id))) {
        ids.push(step.id);
        reasons[step.id] = "Auto-completed via your completed course";
      }
    }
    return { ids, reasons };
  }, [roadmap, experienceStage, courses, books, learningStyle, completedCourseIds]);

  // Hydrate browser-only profile and progress state after the server-safe first render.
  useEffect(() => {
    const storedProfile = readJson<StoredProfile>(PROFILE_KEY, {});
    const savedResult = storedProfile.quizResult ?? quizResult ?? undefined;
    const storedChoices = [careerName, savedResult?.primaryRole?.name, ...(savedResult?.alternatives?.map((role) => role.name) ?? [])].filter((name): name is string => Boolean(name));
    const selected = [storedProfile.selectedCareer, careerName, savedResult?.primaryRole?.name].find((name) => name && (storedChoices.length === 0 || storedChoices.includes(name))) ?? storedChoices[0] ?? "";
    const progress = readJson<RoadmapProgress>(ROADMAP_KEY, { version: 1, careers: {} });
    const slug = getCareerRoadmap(selected || "Technology Professional").slug;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfile(storedProfile);
    setSavedAlternatives(savedResult?.alternatives?.map((role) => role.name).filter((name): name is string => Boolean(name)) ?? []);
    setSelectedCareer(selected);
    setManual(progress.careers?.[slug]?.manual ?? {});
    const savedStyle = String(storedProfile.learningStyle ?? "").toLowerCase();
    setLearningStyle(savedStyle === "video" || savedStyle === "reading" ? savedStyle : "both");
    setExperienceStage(getExperienceStage(storedProfile, savedResult));
    setHydrated(true);
  // This reads browser storage once after hydration; props are used as safe defaults.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const progress = readJson<RoadmapProgress>(ROADMAP_KEY, { version: 1, careers: {} });
      progress.version = 1;
      progress.careers ??= {};
      progress.careers[roadmap.slug] = { ...progress.careers[roadmap.slug], manual, autoCompletedIds: automatic.ids, updatedAt: new Date().toISOString() };
      window.localStorage.setItem(ROADMAP_KEY, JSON.stringify(progress));
    } catch { /* Keep the roadmap usable if storage is unavailable. */ }
  }, [hydrated, roadmap.slug, manual, automatic.ids]);

  function persistProfile(nextCareer: string) {
    try {
      const nextProfile = { ...profile, selectedCareer: nextCareer, selectedCareerSlug: getCareerRoadmap(nextCareer).slug, careerResult: profile.careerResult ?? careerName ?? nextCareer };
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
      setProfile(nextProfile);
    } catch { /* Progress interactions remain available for this session. */ }
  }

  function selectCareer(nextCareer: string) {
    setSelectedCareer(nextCareer);
    const nextRoadmap = getCareerRoadmap(nextCareer);
    const progress = readJson<RoadmapProgress>(ROADMAP_KEY, { version: 1, careers: {} });
    setManual(progress.careers?.[nextRoadmap.slug]?.manual ?? {});
    setExperienceStage(getExperienceStage(profile, quizResult ?? profile.quizResult));
    persistProfile(nextCareer);
    setCelebration("");
  }

  const doneByStep = (id: string) => manual[id] ?? automatic.ids.includes(id);
  const completedCount = roadmap.steps.filter((step) => doneByStep(step.id)).length;
  const total = roadmap.steps.length;
  const percent = total ? Math.round(completedCount / total * 100) : 0;
  const activeIndex = roadmap.steps.findIndex((step) => !doneByStep(step.id));
  const activeStage = activeIndex < 0 ? 5 : roadmap.steps[activeIndex].stageNumber;

  function toggleStep(stepId: string, stageNumber: number) {
    const nextManual = { ...manual, [stepId]: !doneByStep(stepId) };
    setManual(nextManual);
    const willFinish = roadmap.steps.every((step) => step.id === stepId ? nextManual[step.id] : nextManual[step.id] ?? automatic.ids.includes(step.id));
    const step = roadmap.steps.find((item) => item.id === stepId);
    if (willFinish) setCelebration("Quest complete! You’re job-ready. Mee-Eain is cheering you on!");
    else {
      const stageWillFinish = step && roadmap.stages.find((stage) => stage.stageNumber === stageNumber)?.steps.every((item) => item.id === stepId ? nextManual[item.id] : nextManual[item.id] ?? automatic.ids.includes(item.id));
      if (stageWillFinish) setCelebration(`Stage cleared! You’ve unlocked Stage ${Math.min(5, stageNumber + 1)}. Keep your momentum going!`);
      else setCelebration("");
    }
  }

  if (!selectedCareer) return <section className={`${styles.roadmap} ${compact ? styles.compact : ""}`}>
    <div className={styles.empty}><MeeEainMascot className={styles.mascot} label="Mee-Eain mascot cheering you on"/><p className={styles.kicker}>Your next quest starts here</p><h3>Discover your career path</h3><p>Take the Career Discovery Quiz and Mee-Eain will turn your strengths into a practical, step-by-step job-ready roadmap.</p><Link href="/app/quiz">Discover Your Career &amp; Roadmap →</Link></div>
  </section>;

  return <section className={`${styles.roadmap} ${compact ? styles.compact : ""}`} aria-label="Interactive job-ready career roadmap">
    <header className={styles.command}>
      <div className={styles.commandTop}>
        <div className={styles.role}><div className={styles.roleIcon}><CourseIcon title={selectedCareer} description="Career roadmap role" className="dashboard-course-icon" /></div><div><p className={styles.kicker}>Career command · quest log</p><h2>{selectedCareer}</h2><span className={styles.stagePill}>{displayStage(activeStage)}</span></div></div>
        {careerChoices.length > 1 && <div className={styles.careerSwitcher}><label htmlFor="roadmap-career-switch">Quest path</label><select className={styles.careerSelect} id="roadmap-career-switch" value={selectedCareer} onChange={(event) => selectCareer(event.target.value)}>{careerChoices.map((career) => <option key={career} value={career}>{career}</option>)}</select></div>}
      </div>
      <div className={styles.progressBlock}><div className={styles.progressLabels}><span>{completedCount} / {total} steps completed</span><strong>{percent}% Job-Ready</strong></div><div className={styles.progressTrack} role="progressbar" aria-label="Job-ready roadmap progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }}/></div><div className={styles.stageTrack} aria-hidden="true">{roadmap.stages.map((stage) => <span key={stage.stageNumber} data-active={stage.stageNumber <= activeStage || percent === 100}/>)}</div><p className={styles.stageLabel}>Current learning stage · <strong>{displayStage(activeStage)}</strong></p></div>
    </header>

    {celebration && <div className={styles.milestoneBanner} role="status" aria-live="polite"><MeeEainMascot className={styles.mascot} label="Mee-Eain celebrating your progress"/><div className={styles.mascotCopy}><strong>{percent === 100 ? "Job-ready unlocked!" : "Stage milestone!"}</strong><span>{celebration}</span></div><button className={styles.dismiss} aria-label="Dismiss celebration" onClick={() => setCelebration("")}>×</button></div>}
    {percent === 100 && !celebration && <div className={styles.milestoneBanner} role="status"><MeeEainMascot className={styles.mascot} label="Mee-Eain celebrating your completed roadmap"/><div className={styles.mascotCopy}><strong>Job-ready unlocked!</strong><span>You completed every quest. Celebrate, then choose the next direction you want to grow.</span></div></div>}

    <div className={styles.timeline}>
      {roadmap.stages.map((stage) => {
        const stageComplete = stage.steps.every((step) => doneByStep(step.id));
        const stageCurrent = stage.stageNumber === activeStage && percent < 100;
        return <section className={styles.stage} key={stage.stageNumber} aria-label={`Stage ${stage.stageNumber}: ${stage.stageTitle}`}>
          <div className={styles.stageNode} data-complete={stageComplete} data-current={stageCurrent}>{stageComplete ? "✓" : stage.stageNumber}</div>
          <div className={styles.stageContent}>
            <div className={styles.stageHeading}><h3>STAGE {stage.stageNumber} · {stage.stageTitle}</h3><small>{stage.steps.filter((step) => doneByStep(step.id)).length}/{stage.steps.length} steps</small></div>
            <div className={styles.steps}>{stage.steps.map((step) => {
              const done = doneByStep(step.id);
              const active = !done && roadmap.steps.find((item) => !doneByStep(item.id))?.id === step.id;
              const state = done ? "completed" : active ? "active" : "upcoming";
              const autoDone = done && manual[step.id] === undefined && automatic.ids.includes(step.id);
              return <article className={styles.stepCard} data-state={state} key={step.id}>
                <div className={styles.stepHeader}><span className={styles.stepNumber}>{done ? "✓" : String(step.stepNumber).padStart(2, "0")}</span><div className={styles.stepName}><h4>{step.title}</h4><p>{step.description}</p></div><div className={styles.stepMeta}>{active && <span className={styles.upNextPill}>Up Next</span>}{done && <span className={styles.completePill}>{autoDone ? automatic.reasons[step.id] ?? "Auto-completed" : "Completed"}</span>}<span className={styles.duration}>{step.estimatedDuration}</span></div></div>
                {active && <div className={styles.mascotRow}><MeeEainMascot className={styles.mascot} label="Mee-Eain cheering you on"/><span>You’ve got this! One small quest at a time.</span></div>}
                <details className={styles.stepDetails} open={active}>
                  <summary>{active ? "Quest briefing & learning resources" : "View skills, milestone & resources"}</summary>
                  <p className={styles.milestone}>{step.milestoneCheck}</p>
                  <ul className={styles.skills}>{step.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                  <RoadmapStepResources step={step} courses={courses} books={books} learningStyle={learningStyle}/>
                </details>
                <button className={styles.toggle} type="button" aria-pressed={done} onClick={() => toggleStep(step.id, stage.stageNumber)}>{done ? "↺ Mark for review" : active ? "Start / Mark Complete ✓" : "Mark complete ✓"}</button>
              </article>;
            })}</div>
          </div>
        </section>;
      })}
    </div>
  </section>;
}
