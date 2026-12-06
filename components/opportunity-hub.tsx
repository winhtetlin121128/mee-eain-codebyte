"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/modal";
import { submitOpportunityApplication, toggleOpportunityChecklist } from "@/lib/actions/opportunities";
import type { ApplicationStep } from "@/db/schema";

export type Opportunity = { id: string; title: string; organization: string; logoUrl: string | null; domain: string | null; location: string; region: string; workMode: string; tags: string[]; requiredSkills: string[]; recommendedLevel: string; deadline: string; status: string; applyUrl: string; description: string; degreeLevel?: string; fundingType?: string; itRelevance?: string; whatToImprove?: string[]; roleType?: string; compensationOrStipend?: string; applicationSteps: ApplicationStep[]; featured: boolean; isOpen: boolean };
type Checklists = Record<string, number[]>;
const filters = ["All", "Open Now", "Best for My Skills", "Fully Funded", "CS & Tech", "AI & Data", "Cybersecurity", "Undergraduate", "Master's"];
const skillTerms = ["javascript", "typescript", "python", "html", "css", "react", "sql", "data analysis", "machine learning", "artificial intelligence", "ai", "cybersecurity", "networking", "linux", "git", "ux/ui", "programming fundamentals", "programming", "problem solving", "academic readiness"];
const aliases: Record<string, string> = { js: "javascript", ts: "typescript", "machine learning": "machine learning", "data analytics": "data analysis", "problem-solving": "problem solving", "computer science": "programming fundamentals", "software development": "programming fundamentals" };
function collectText(value: unknown, depth = 0): string[] { if (depth > 5 || value == null) return []; if (typeof value === "string") return [value]; if (Array.isArray(value)) return value.flatMap((part) => collectText(part, depth + 1)); if (typeof value === "object") return Object.entries(value as Record<string, unknown>).filter(([key]) => !/email|password|token|secret/i.test(key)).flatMap(([key, item]) => [key, ...collectText(item, depth + 1)]); return []; }
function collectCompletedText(value: unknown, depth = 0, parentKey = ""): string[] { if (depth > 6 || value == null) return []; if (Array.isArray(value)) return /completed|done/i.test(parentKey) ? value.flatMap((part) => collectText(part)) : value.flatMap((part) => collectCompletedText(part, depth + 1, parentKey)); if (typeof value !== "object") return value === true && parentKey ? [parentKey] : []; const record = value as Record<string, unknown>; if (record.completed === true || record.isCompleted === true || record.done === true || record.status === "completed") return collectText(record); return Object.entries(record).flatMap(([key, item]) => /completed|done/i.test(key) && Array.isArray(item) ? item.flatMap((part) => collectText(part)) : item === true ? [key] : collectCompletedText(item, depth + 1, key)); }
function inferSkills(sources: unknown[]) { const parts = sources.flatMap((source) => { if (typeof source === "object" && source !== null && "storageKey" in source && "value" in source) { const saved = source as { storageKey: string; value: unknown }; return saved.storageKey === "mee_eain_roadmap_progress" ? collectCompletedText(saved.value) : collectText(saved.value); } return collectText(source); }); const text = parts.join(" ").toLowerCase(); return new Set(skillTerms.filter((term) => { const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"); return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, "i").test(text); }).map((term) => aliases[term] ?? term)); }
function normalizeSkill(value: string) { const lower = value.toLowerCase().trim(); return aliases[lower] ?? lower; }
function inferLevel(sources: unknown[]) { const text = sources.flatMap((source) => collectText(source)).join(" ").toLowerCase(); if (/\b(phd|doctoral|advanced|senior)\b/.test(text)) return "Advanced"; if (/\b(master'?s|graduate|intermediate)\b/.test(text)) return "Intermediate"; if (/\b(undergraduate|bachelor'?s|beginner|entry.level)\b/.test(text)) return "Beginner"; return null; }
function evaluate(item: Opportunity, skills: Set<string>, level: string | null) {
  const matchedSkills = item.requiredSkills.filter((skill) => { const required = normalizeSkill(skill); if (skills.has(required) || [...skills].some((owned) => owned.includes(required) || required.includes(owned))) return true; return required === "programming fundamentals" && ["javascript", "typescript", "python", "react", "sql", "html", "css", "programming"].some((owned) => skills.has(owned)); });
  const ratio = item.requiredSkills.length ? matchedSkills.length / item.requiredSkills.length : 1;
  const levelOrder = ["Beginner", "Intermediate", "Advanced"];
  const stageGap = level ? levelOrder.indexOf(item.recommendedLevel) - levelOrder.indexOf(level) : 0;
  const status: "Best Match" | "Good Fit" | "Not Recommended Yet" = stageGap > 1 || (ratio < 0.5 && matchedSkills.length === 0 && item.requiredSkills.length > 0) ? "Not Recommended Yet" : ratio >= 0.7 ? "Best Match" : matchedSkills.length > 0 || item.requiredSkills.length === 0 ? "Good Fit" : "Not Recommended Yet";
  const gaps = item.requiredSkills.filter((skill) => !matchedSkills.includes(skill));
  const reason = stageGap > 0 ? `This listing recommends ${item.recommendedLevel} readiness; your profile currently indicates ${level}. Build toward that level first.` : status === "Best Match" ? `Your current skills match ${matchedSkills.length} of ${item.requiredSkills.length || matchedSkills.length} key areas${level ? `, and your ${level.toLowerCase()} stage aligns` : ""}.` : status === "Good Fit" ? `You already have a foundation; strengthen ${gaps.slice(0, 2).join(" and ") || "your application evidence"}.` : `This listing asks for ${gaps.slice(0, 2).join(" and ") || "more experience"}. Build those first, then revisit.`;
  return { status, matchedSkills, gaps, ratio, reason };
}

export function OpportunityHub({ scholarships, jobs, initialType, initialSkills, checklistState, initialApplications, applicantName, applicantEmail }: { scholarships: Opportunity[]; jobs: Opportunity[]; initialType: "scholarship" | "job"; initialSkills: string[]; checklistState: Checklists; initialApplications: string[]; applicantName: string; applicantEmail: string }) {
  const type = initialType;
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [checked, setChecked] = useState<Checklists>(checklistState);
  const [message, setMessage] = useState("");
  const [applications, setApplications] = useState(initialApplications);
  const [resumeUrl, setResumeUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [applicationNote, setApplicationNote] = useState("");
  const [applicationMessage, setApplicationMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [skillSources, setSkillSources] = useState<unknown[]>([initialSkills]);
  const skills = useMemo(() => inferSkills([...skillSources, initialSkills]), [skillSources, initialSkills]);
  const level = useMemo(() => inferLevel(skillSources), [skillSources]);
  const all = type === "scholarship" ? scholarships : jobs;
  const evaluations = useMemo(() => new Map(all.map((item) => [item.id, evaluate(item, skills, level)])), [all, skills, level]);
  const shown = useMemo(() => all.map((item) => ({ item, fit: evaluations.get(item.id)! })).filter(({ item, fit }) => {
    const q = search.toLowerCase().trim();
    if (q && !`${item.title} ${item.organization} ${item.location} ${item.requiredSkills.join(" ")} ${item.tags.join(" ")}`.toLowerCase().includes(q)) return false;
    if (filter === "Open Now" && !["Open Now", "Rolling"].includes(item.status)) return false;
    if (filter === "Best for My Skills" && fit.status === "Not Recommended Yet") return false;
    if (filter === "Fully Funded" && item.fundingType !== "Fully Funded") return false;
    if (!["All", "Open Now", "Best for My Skills", "Fully Funded"].includes(filter) && !item.tags.includes(filter) && item.degreeLevel !== filter) return false;
    return true;
  }).sort((a, b) => ["Best Match", "Good Fit", "Not Recommended Yet"].indexOf(a.fit.status) - ["Best Match", "Good Fit", "Not Recommended Yet"].indexOf(b.fit.status) || Number(b.item.featured) - Number(a.item.featured) || a.item.title.localeCompare(b.item.title)), [all, evaluations, filter, search]);

  // Read only existing profile/progress keys; no learning or authentication data is rewritten.
  useEffect(() => {
    const stored: unknown[] = [];
    for (const key of ["mee_eain_career_profile", "mee_eain_quiz_progress", "mee_eain_roadmap_progress", "mee_eain_auth_user"]) {
      try { const raw = window.localStorage.getItem(key); if (raw) stored.push({ storageKey: key, value: JSON.parse(raw) }); } catch { /* Ignore malformed older browser data. */ }
    }
    if (stored.length) setSkillSources([initialSkills, ...stored]);
  }, [initialSkills]);

  async function toggleStep(item: Opportunity, index: number) {
    const key = `${type}:${item.id}`;
    const old = checked[key] ?? [];
    const next = old.includes(index) ? old.filter((value) => value !== index) : [...old, index].sort((a, b) => a - b);
    setChecked((current) => ({ ...current, [key]: next })); setMessage("");
    try { const saved = await toggleOpportunityChecklist(type, item.id, index); setChecked((current) => ({ ...current, [key]: saved })); }
    catch (error) { setChecked((current) => ({ ...current, [key]: old })); setMessage(error instanceof Error ? error.message : "Could not save checklist."); }
  }
  async function submitInterest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setSubmitting(true); setApplicationMessage("");
    try {
      const result = await submitOpportunityApplication(type, selected.id, { resumeUrl, portfolioUrl, note: applicationNote });
      setApplicationMessage(result.message);
      if (result.ok) setApplications((current) => [...current, `${type}:${selected.id}`]);
    } catch (error) { setApplicationMessage(error instanceof Error ? error.message : "Could not submit your interest."); }
    finally { setSubmitting(false); }
  }
  const currentFit = selected ? evaluate(selected, skills, level) : null;
  const currentChecked = selected ? checked[`${type}:${selected.id}`] ?? [] : [];
  const alreadySubmitted = selected ? applications.includes(`${type}:${selected.id}`) : false;

  return <main className="opportunity-hub user-dashboard-theme">
    <section className="opportunity-hub-hero"><p className="eyebrow">EXPLORE // NEXT QUEST</p><h1>{type === "scholarship" ? "Scholarship Hub" : "Jobs & Internships"}</h1><p>Find a next step that fits your skills. Use the guide to prepare a stronger application.</p><div className="opportunity-hub-switch"><Link href="/app/dashboard/scholarships" aria-current={type === "scholarship" ? "page" : undefined}>Scholarships <span>{scholarships.filter((item) => item.isOpen).length}</span></Link><Link href="/app/dashboard/jobs" aria-current={type === "job" ? "page" : undefined}>Jobs <span>{jobs.filter((item) => item.isOpen).length}</span></Link></div></section>
    <section className="opportunity-hub-tools"><label className="opportunity-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search titles, skills, organizations..." aria-label="Search opportunities" /></label><div className="opportunity-filters" aria-label="Opportunity filters">{filters.map((tag) => <button key={tag} type="button" className={filter === tag ? "active" : ""} onClick={() => setFilter(tag)}>{tag}</button>)}</div><div className="opportunity-skill-summary"><span className="eyebrow">MATCHING FROM YOUR LEARNING PROFILE</span><p>{[...skills].length ? [...skills].map((skill) => <b key={skill}>{skill}</b>) : <span>Add skills to your profile or finish the career quiz to personalize matches.</span>}</p></div></section>
    <div className="opportunity-results-heading"><div><p className="eyebrow">{type === "scholarship" ? "LEARNING FUNDS" : "BUILD YOUR EXPERIENCE"}</p><h2>{shown.length} opportunities</h2></div></div>
    <section className="opportunity-grid">{shown.map(({ item, fit }) => <article className={`opportunity-card fit-${fit.status.toLowerCase().replaceAll(" ", "-")}`} key={item.id}>
      <div className="opportunity-card-top">{item.logoUrl ? <img src={item.logoUrl} alt="" loading="lazy" /> : <span className="opportunity-card-logo">✦</span>}<div><span className={`opportunity-fit fit-${fit.status.toLowerCase().replaceAll(" ", "-")}`}>{fit.status}</span>{item.featured && <span className="opportunity-featured">FEATURED</span>}</div></div>
      <h3>{item.title}</h3><p className="opportunity-org">{item.organization} · {item.location}</p><p className="opportunity-description">{item.description || item.itRelevance || "Explore the official details and prepare your application."}</p>
      <div className="opportunity-meta">{type === "scholarship" ? <><span>{item.fundingType}</span><span>{item.degreeLevel}</span></> : <><span>{item.roleType}</span><span>{item.workMode}</span></>}<span>{item.recommendedLevel}</span><span>{item.status} · {item.deadline}</span></div>
      <p className="opportunity-fit-reason">{fit.reason}</p><div className="opportunity-card-actions"><button type="button" onClick={() => { setSelected(item); setMessage(""); setApplicationMessage(""); setResumeUrl(""); setPortfolioUrl(""); setApplicationNote(""); }}>Application guide →</button>{item.applyUrl.startsWith("https://") ? <a href={item.applyUrl} target="_blank" rel="noreferrer">Official site ↗</a> : <span>Official link not added</span>}</div>
    </article>)}</section>
    {!shown.length && <div className="opportunity-empty">No opportunities match this filter yet. Try another tag or search.</div>}
    <Modal open={!!selected} title={selected?.title ?? "Application guide"} onClose={() => setSelected(null)} className="opportunity-detail-modal"><div className="opportunity-detail-content">{selected && currentFit && <>
      <p className={`opportunity-fit fit-${currentFit.status.toLowerCase().replaceAll(" ", "-")}`}>{currentFit.status}</p><p className="muted">{selected.organization} · {selected.location} · {selected.status}</p><p>{selected.description || selected.itRelevance}</p>
      <section><h3>What to Do Next With Your Current Skills</h3><p>{currentFit.reason}</p>{currentFit.gaps.length ? <ul>{(selected.whatToImprove?.length ? selected.whatToImprove : currentFit.gaps.map((skill) => `Build evidence in ${skill} through a project or course.`)).map((tip) => <li key={tip}>{tip}</li>)}</ul> : <p>Your current skills line up well. Add a project or portfolio link that proves your experience.</p>}<Link href="/app/dashboard/courses">Browse matching courses →</Link></section>
      <section><div className="opportunity-checklist-heading"><h3>Step-by-Step Application Guide</h3><span>{currentChecked.length}/{selected.applicationSteps.length} complete</span></div><div className="opportunity-steps">{selected.applicationSteps.map((step, index) => <label key={`${index}-${step.title}`}><input type="checkbox" checked={currentChecked.includes(index)} onChange={() => void toggleStep(selected, index)} /><span><b>{String(index + 1).padStart(2, "0")} · {step.title}</b><small>{step.detail}</small></span></label>)}</div>{message && <p role="alert" className="opportunity-error">{message}</p>}</section>
      {selected.applyUrl.startsWith("https://") && <a className="button button-primary opportunity-apply" href={selected.applyUrl} target="_blank" rel="noreferrer">Visit official application ↗</a>}
      <section className="opportunity-application-section"><h3>Send your interest to Mee-Eain</h3><p className="muted">This shares your profile name, email, résumé link and note with Mee-Eain admins. It does not submit an application to the employer; use the official link above too.</p>{alreadySubmitted ? <p className="opportunity-application-success">Your interest has been submitted. You can still apply through the official employer link.</p> : <form className="opportunity-application-form" onSubmit={submitInterest}>
        <p className="opportunity-applicant-identity"><b>{applicantName}</b><span>{applicantEmail}</span></p>
        <label><span>Résumé / CV link</span><input className="input" type="url" required value={resumeUrl} onChange={(event) => setResumeUrl(event.target.value)} placeholder="https://…" /></label>
        <label><span>Portfolio link (optional)</span><input className="input" type="url" value={portfolioUrl} onChange={(event) => setPortfolioUrl(event.target.value)} placeholder="https://…" /></label>
        <label><span>Note (optional)</span><textarea className="textarea" rows={3} maxLength={3000} value={applicationNote} onChange={(event) => setApplicationNote(event.target.value)} placeholder="A short introduction or relevant experience" /></label>
        {applicationMessage && <p role="status" className={applicationMessage.startsWith("Your interest") ? "opportunity-application-success" : "opportunity-error"}>{applicationMessage}</p>}
        <button className="button button-primary" disabled={submitting}>{submitting ? "Sending…" : "Submit interest"}</button>
      </form>}</section>
    </>}</div></Modal>
  </main>;
}
