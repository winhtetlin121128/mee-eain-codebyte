"use client";

import { useActionState } from "react";
import { CourseImageUpload } from "@/components/course-image-upload";
import { submitVolunteerCourse, type VolunteerCourseFormState } from "@/lib/actions/community";

const initialState: VolunteerCourseFormState = {};

export function CourseSubmitForm() {
  const [state, formAction, pending] = useActionState(submitVolunteerCourse, initialState);

  return <form action={formAction} className="stack">
    <label><span className="label">Course title</span><input className="input" name="title" required maxLength={140} /></label>
    <CourseImageUpload />
    <label><span className="label">Description</span><textarea className="textarea" name="description" required /></label>
    <label><span className="label">YouTube video link</span><input className="input" name="videoUrl" type="url" placeholder="https://www.youtube.com/watch?v=…" required /></label>
    <label><span className="label">Chapter list (fallback)</span><textarea className="textarea chapter-input" name="lessonChapters" placeholder={"00:00 What is Python?\n04:16 Installing Python\n12:30 Variables and data types"} /></label>
    <p className="muted">Use one timestamp and title per line, starting at 00:00. Example: 04:16 Installing Python. When configured, chapters are imported from the YouTube description automatically.</p>
    <label><span className="label">Level</span><select className="select" name="level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
    {state.error && <p role="alert" className="muted" style={{ color: "#b42318" }}>{state.error}</p>}
    {state.success && <p role="status" className="muted" style={{ color: "#078755" }}>{state.success}</p>}
    <button className="button button-primary" disabled={pending}>{pending ? "Sending for review…" : "Send for review"}</button>
  </form>;
}
