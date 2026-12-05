"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { saveProfileProjects } from "@/lib/actions/user";
import type { ProfileProject } from "@/db/schema";

export function ProfileProjectManager({ initialProjects }: { initialProjects: ProfileProject[] }) {
  const [projects, setProjects] = useState(initialProjects);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const url = String(formData.get("url") ?? "").trim();
    const skills = String(formData.get("skills") ?? "").split(",").map((skill) => skill.trim()).filter(Boolean);
    const project: ProfileProject = { id: crypto.randomUUID(), title, description, url, skills };
    setSaving(true); setMessage("");
    try {
      const nextProjects = [...projects, project];
      await saveProfileProjects(nextProjects);
      setProjects(nextProjects); setAdding(false); form.reset(); setMessage("Project added."); router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add project.");
    } finally { setSaving(false); }
  }

  async function remove(id: string) {
    setSaving(true); setMessage("");
    try {
      const nextProjects = projects.filter((project) => project.id !== id);
      await saveProfileProjects(nextProjects); setProjects(nextProjects); setMessage("Project removed."); router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove project.");
    } finally { setSaving(false); }
  }

  return <div className="profile-project-manager">
    {projects.length > 0 && <div className="profile-project-grid">{projects.map((project) => <article className="profile-project-card" key={project.id}>
      <span className="profile-project-icon" aria-hidden="true">⌘</span>
      <div className="profile-project-copy"><strong>{project.title}</strong>{project.description && <small>{project.description}</small>}</div>
      <button className="profile-project-remove" type="button" disabled={saving} aria-label={`Remove ${project.title}`} title={`Remove ${project.title}`} onClick={() => void remove(project.id)}>×</button>
      {project.skills.length > 0 && <div className="profile-project-tags">{project.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>}
      {project.url && <a className="profile-project-link" href={project.url} target="_blank" rel="noreferrer">View project ↗</a>}
    </article>)}</div>}

    {projects.length === 0 && !adding && <p className="profile-empty-note">Add a project you’ve built to show it on your profile.</p>}
    {adding ? <form className="profile-project-form" onSubmit={(event) => void submit(event)}>
      <label><span>Project name</span><input name="title" required maxLength={80} placeholder="e.g. Portfolio website" /></label>
      <label><span>Description</span><textarea name="description" maxLength={500} placeholder="What did you build?" /></label>
      <label><span>Project URL</span><input name="url" type="url" placeholder="https://example.com" /></label>
      <label><span>Skills used</span><input name="skills" placeholder="JavaScript, React" /></label>
      <div className="profile-project-form-actions"><button type="submit" disabled={saving}>{saving ? "Saving…" : "Save project"}</button><button type="button" disabled={saving} onClick={() => setAdding(false)}>Cancel</button></div>
    </form> : <button className="profile-add-project" type="button" disabled={saving || projects.length >= 12} onClick={() => { setMessage(""); setAdding(true); }}>{projects.length ? "+ Add project" : "+ Add your first project"}</button>}
    <p className="profile-manager-message" role="status" aria-live="polite">{message}</p>
  </div>;
}
