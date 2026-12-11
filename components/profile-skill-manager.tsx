"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { saveProfileSkills } from "@/lib/actions/user";

export function ProfileSkillManager({ initialSkills }: { initialSkills: string[] }) {
  const [skills, setSkills] = useState(initialSkills);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const skill = String(formData.get("skill") ?? "").trim().replace(/\s+/g, " ");
    if (!skill || skills.some((item) => item.toLowerCase() === skill.toLowerCase())) { setMessage(skill ? "That skill is already listed." : "Enter a skill name."); return; }
    setSaving(true); setMessage("");
    try {
      const nextSkills = [...skills, skill];
      await saveProfileSkills(nextSkills); setSkills(nextSkills); setAdding(false); form.reset(); setMessage("Skill added."); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not add skill."); }
    finally { setSaving(false); }
  }

  async function remove(skill: string) {
    setSaving(true); setMessage("");
    try {
      const nextSkills = skills.filter((item) => item !== skill);
      await saveProfileSkills(nextSkills); setSkills(nextSkills); setMessage("Skill removed."); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not remove skill."); }
    finally { setSaving(false); }
  }

  return <div className="profile-skill-manager">
    {skills.length > 0 ? <div className="profile-skill-list">{skills.map((skill) => <span className="profile-skill-chip" key={skill}>{skill}<button type="button" disabled={saving} aria-label={`Remove ${skill}`} title={`Remove ${skill}`} onClick={() => void remove(skill)}>×</button></span>)}</div> : <p className="profile-empty-note">Add skills you’re learning or using.</p>}
    {adding ? <form className="profile-skill-form" onSubmit={(event) => void submit(event)}><input aria-label="Skill name" name="skill" autoFocus maxLength={32} placeholder="e.g. JavaScript" /><button type="submit" disabled={saving}>{saving ? "Saving…" : "Add"}</button><button type="button" disabled={saving} onClick={() => setAdding(false)}>Cancel</button></form> : <button className="profile-add-skill" type="button" disabled={saving || skills.length >= 20} onClick={() => { setMessage(""); setAdding(true); }}>+ Add skill</button>}
    <p className="profile-manager-message" role="status" aria-live="polite">{message}</p>
  </div>;
}
