"use client";

import { useMemo, useState, type FormEvent } from "react";
import { deleteOpportunity, saveOpportunity } from "@/lib/actions/opportunities";
import type { ApplicationStep } from "@/db/schema";
import type { Opportunity } from "@/components/opportunity-hub";
import { Modal } from "@/components/ui/modal";

type OpportunityApplicant = { id: string; name: string; email: string; resumeUrl: string; portfolioUrl: string | null; note: string; status: string; submittedAt: Date | string };
type AdminOpportunity = Partial<Opportunity> & { id: string; title: string; location: string; organization?: string; roleType?: string; compensationOrStipend?: string; itRelevance?: string; whatToImprove?: string[]; fundingType?: string; degreeLevel?: string; company?: string; type?: string; applicants?: OpportunityApplicant[] };
const initial = (kind: "scholarship" | "job") => ({ title: "", organization: "", applyUrl: "https://", logoUrl: "", location: "Global", region: "Global", workMode: "Remote", tags: "", requiredSkills: "", recommendedLevel: "Beginner", deadline: "Check official site", status: "Open Now", description: "", degreeLevel: "Undergraduate", fundingType: "Fully Funded", itRelevance: "", whatToImprove: "", roleType: "Internship", compensationOrStipend: "Not listed", applicationSteps: "Confirm eligibility\nPrepare required documents\nSubmit through the official link", featured: false, ...(kind === "job" ? { roleType: "Internship" } : {}) });
const array = (value: unknown) => Array.isArray(value) ? value.map(String).join(", ") : "";
const lines = (value: unknown) => Array.isArray(value) ? value.map((step) => typeof step === "string" ? step : (step as ApplicationStep).title).join("\n") : "";

export function AdminOpportunityManager({ kind, records }: { kind: "scholarship" | "job"; records: AdminOpportunity[] }) {
  const [editing, setEditing] = useState<AdminOpportunity | null>(null);
  const [viewingApplicants, setViewingApplicants] = useState<AdminOpportunity | null>(null);
  const [form, setForm] = useState<Record<string, string | boolean>>(initial(kind));
  const [filter, setFilter] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const filtered = useMemo(() => records.filter((row) => `${row.title} ${row.organization ?? row.company} ${row.location}`.toLowerCase().includes(filter.toLowerCase())), [records, filter]);
  function open(row?: AdminOpportunity) {
    setEditing(row ?? null); setError(""); setPreview(false);
    if (!row) { setForm(initial(kind)); return; }
    setForm({ title: row.title, organization: row.organization ?? row.company ?? "", applyUrl: row.applyUrl?.startsWith("https://") ? row.applyUrl : "https://", logoUrl: row.logoUrl ?? "", location: row.location, region: row.region ?? "Global", workMode: row.workMode ?? "Remote", tags: array(row.tags), requiredSkills: array(row.requiredSkills), recommendedLevel: row.recommendedLevel ?? "Beginner", deadline: row.deadline ?? "Rolling", status: row.status ?? (row.isOpen ? "Open Now" : "Closed"), description: row.description ?? "", degreeLevel: row.degreeLevel ?? "Undergraduate", fundingType: row.fundingType ?? "Fully Funded", itRelevance: row.itRelevance ?? "", whatToImprove: array(row.whatToImprove), roleType: row.roleType ?? row.type ?? "Internship", compensationOrStipend: row.compensationOrStipend ?? "Not listed", applicationSteps: lines(row.applicationSteps), featured: row.featured ?? false });
  }
  function change(name: string, value: string | boolean) { setForm((current) => ({ ...current, [name]: value })); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const data = { ...form, id: editing?.id, tags: String(form.tags).split(",").map((part) => part.trim()).filter(Boolean), requiredSkills: String(form.requiredSkills).split(",").map((part) => part.trim()).filter(Boolean), whatToImprove: String(form.whatToImprove).split("\n").map((part) => part.trim()).filter(Boolean), applicationSteps: String(form.applicationSteps).split("\n").map((title) => title.trim()).filter(Boolean).map((title) => ({ title, detail: "Use the official instructions to complete this step." })) };
    try { await saveOpportunity(kind, data); setEditing(null); setForm(initial(kind)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not save this opportunity."); }
    finally { setBusy(false); }
  }
  async function remove(row: AdminOpportunity) { if (!window.confirm(`Delete “${row.title}”?`)) return; try { await deleteOpportunity(kind, row.id); } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not delete this listing."); } }
  const set = (name: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => change(name, event.target.type === "checkbox" ? (event.target as HTMLInputElement).checked : event.target.value);
  const input = (name: string, label: string, type = "text", required = false) => <label className="admin-opportunity-field" key={name}><span>{label}</span><input className="input" name={name} type={type} required={required} value={String(form[name] ?? "")} onChange={set(name)} /></label>;
  const select = (name: string, label: string, options: string[]) => <label className="admin-opportunity-field" key={name}><span>{label}</span><select className="select" name={name} value={String(form[name] ?? "")} onChange={set(name)}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
  const area = (name: string, label: string, hint: string, required = false) => <label className="admin-opportunity-field admin-opportunity-wide" key={name}><span>{label}</span><textarea className="textarea" name={name} rows={3} required={required} placeholder={hint} value={String(form[name] ?? "")} onChange={set(name)} /></label>;

  return <section className="admin-opportunity-manager">
    <header className="admin-opportunity-heading"><div><p className="eyebrow">ADMIN // OPPORTUNITY DESK</p><h1>{kind === "scholarship" ? "Scholarships" : "Jobs & Internships"}</h1><p>Create and maintain the listings shown in Explore.</p></div><button className="button button-primary" type="button" onClick={() => open()}>+ Create {kind}</button></header>
    <div className="admin-opportunity-layout"><section className="panel admin-opportunity-form-panel"><div className="admin-opportunity-form-title"><h2>{editing ? "Edit listing" : `Create ${kind}`}</h2><button className="button" type="button" onClick={() => setPreview((value) => !value)}>{preview ? "Edit form" : "Preview"}</button></div>
      <form className="admin-opportunity-form" onSubmit={submit}>
        {input("title", "Title", "text", true)}{input("organization", kind === "scholarship" ? "Organization" : "Company", "text", true)}{input("applyUrl", "Official application URL", "url", true)}{input("logoUrl", "Logo URL (optional)", "url")}{input("location", "Location", "text", true)}{input("region", "Region")}
        {select("workMode", "Work mode", ["Remote", "Hybrid", "On-site", "Global", "Not specified"])}{select("status", "Status", ["Open Now", "Upcoming", "Rolling", "Closed"])}{input("deadline", "Deadline / note")}{select("recommendedLevel", "Recommended level", ["Beginner", "Intermediate", "Advanced"])}{input("tags", "Menu tags", "text")}{input("requiredSkills", "Required skills", "text")}
        {kind === "scholarship" ? <>{input("degreeLevel", "Degree level")}{select("fundingType", "Funding type", ["Fully Funded", "Partial / Stipend", "Tuition Waiver"])}{area("itRelevance", "IT relevance", "Eligible IT programmes and subject fit")}{area("whatToImprove", "What to improve (one per line)", "Build a Python project...")}</> : <>{select("roleType", "Role type", ["Internship", "Junior", "Full-Time", "Part-Time", "Freelance / Project", "Restaurant Crew", "RSC Crew"])}{input("compensationOrStipend", "Compensation / stipend")}</>}
        {area("description", "Description", "Describe the opportunity")}{area("applicationSteps", "Application guide (one step per line)", "Confirm eligibility", true)}<label className="admin-opportunity-featured"><input type="checkbox" checked={Boolean(form.featured)} onChange={set("featured")} /> Feature this listing</label>
        {error && <p role="alert" className="opportunity-error admin-opportunity-wide">{error}</p>}
        <div className="admin-opportunity-actions"><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : `Publish ${kind}`}</button>{editing && <button className="button" type="button" onClick={() => open()}>Cancel edit</button>}</div>
      </form>
    </section>
    <section className="panel admin-opportunity-records"><div className="admin-opportunity-records-heading"><div><p className="eyebrow">LIVE IN EXPLORE</p><h2>{records.length} listings</h2></div><input className="input" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filter listings" aria-label="Filter admin listings" /></div>{filtered.map((row) => <article className="admin-opportunity-row" key={row.id}><div><h3>{row.title}</h3><p>{row.organization ?? row.company} · {row.status}{row.isOpen ? " · open" : ""}</p></div><div className="admin-opportunity-row-actions"><button className="button" type="button" onClick={() => setViewingApplicants(row)}>Applicants ({row.applicants?.length ?? 0})</button><button className="button" type="button" onClick={() => open(row)}>Edit</button><button className="button button-danger" type="button" onClick={() => void remove(row)}>Delete</button></div></article>)}{!filtered.length && <p className="empty">No matching listings.</p>}</section></div>
    {preview && <aside className="admin-opportunity-preview"><p className="eyebrow">LISTING PREVIEW</p><h2>{String(form.title || "Opportunity title")}</h2><p>{String(form.organization || "Organization / Company")} · {String(form.location)}</p><p>{String(form.description || "Opportunity description preview")}</p></aside>}
    <Modal open={!!viewingApplicants} title={`Applicants · ${viewingApplicants?.title ?? "Opportunity"}`} onClose={() => setViewingApplicants(null)} className="admin-applicants-modal"><div className="admin-applicant-list">{viewingApplicants?.applicants?.length ? viewingApplicants.applicants.map((applicant) => <article className="admin-applicant-card" key={applicant.id}><header><div><h3>{applicant.name}</h3><a href={`mailto:${applicant.email}`}>{applicant.email}</a></div><span>{applicant.status}</span></header><p className="muted">Submitted {new Date(applicant.submittedAt).toLocaleString()}</p><div className="admin-applicant-links"><a href={applicant.resumeUrl} target="_blank" rel="noreferrer">Open résumé ↗</a>{applicant.portfolioUrl && <a href={applicant.portfolioUrl} target="_blank" rel="noreferrer">Open portfolio ↗</a>}</div>{applicant.note && <section><b>Applicant note</b><p>{applicant.note}</p></section>}</article>) : <p className="admin-applicant-empty">No applicants have submitted for this listing yet.</p>}</div></Modal>
  </section>;
}
