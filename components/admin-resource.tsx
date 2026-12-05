"use client";

import { useRef, useState, type FormEvent } from "react";
import { CourseImageUpload } from "@/components/course-image-upload";
import { deleteResource, saveResource } from "@/lib/actions/admin";

type Resource = "post" | "course" | "job" | "game";
type Row = Record<string, string | number | boolean | Date | null | unknown[]>;

const fields: Record<Resource, Array<{ name: string; label: string; type?: string }>> = {
  post: [{ name: "title", label: "Title" }, { name: "category", label: "Category" }, { name: "summary", label: "Summary" }, { name: "body", label: "Body" }, { name: "location", label: "Location" }, { name: "link", label: "Link" }],
  course: [{ name: "title", label: "Title" }, { name: "description", label: "Description" }, { name: "videoUrl", label: "Course or platform URL", type: "url" }, { name: "imageUrl", label: "Course image (optional override)" }, { name: "level", label: "Level" }, { name: "lessonsCount", label: "Lessons", type: "number" }],
  job: [{ name: "title", label: "Title" }, { name: "company", label: "Company" }, { name: "location", label: "Location" }, { name: "type", label: "Type" }],
  game: [{ name: "title", label: "Title" }, { name: "description", label: "Description" }],
};

export function AdminResource({ resource, rows, columns }: { resource: Resource; rows: Row[]; columns: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const confirmDialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const [formVersion, setFormVersion] = useState(0);

  function open(row: Row | null) {
    setEditing(row);
    setError("");
    setFormVersion((version) => version + 1);
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data: Record<string, FormDataEntryValue | boolean> = {};
    for (const field of fields[resource]) data[field.name] = form.get(field.name) ?? "";
    data.isPublished = true;
    data.isOpen = true;
    data.isActive = true;
    if (editing?.id) data.id = String(editing.id);
    try {
      await saveResource(resource, data);
      dialog.current?.close();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
    }
  }

  return <>
    <div className="row" style={{ justifyContent: "space-between" }}>
      <div><p className="eyebrow">Management</p><h1 className="page-title">{resource[0].toUpperCase() + resource.slice(1)}s</h1></div>
      <button className="button button-primary" onClick={() => open(null)}>Create {resource}</button>
    </div>
    <section className="panel table-wrap">
      <table className="table">
        <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}<th>Actions</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={String(row.id)}>
          {columns.map((column) => <td key={column}>{String(row[column] ?? "—")}</td>)}
          <td><div className="row"><button className="button" onClick={() => open(row)}>Edit</button><button className="button button-danger" onClick={() => { setDeleting(String(row.id)); confirmDialog.current?.showModal(); }}>Delete</button></div></td>
        </tr>)}</tbody>
      </table>
      {!rows.length && <div className="empty">No records yet.</div>}
    </section>
    <dialog ref={dialog} className="modal admin-resource-modal" onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <form key={formVersion} autoComplete="off" className="stack admin-resource-form" onSubmit={submit}>
        <div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">{editing ? "Edit" : "Create"} {resource}</h2><button type="button" className="button button-ghost" onClick={() => dialog.current?.close()} aria-label="Close dialog">×</button></div>
        {fields[resource].map((field) => field.name === "imageUrl" ? <CourseImageUpload key={`${formVersion}-${field.name}`} initialUrl={String(editing?.imageUrl ?? "")} /> : <label key={field.name}>
          <span className="label">{field.label}</span>
          {field.name === "body" || field.name === "description" || field.name === "summary" ? <textarea className="textarea" name={field.name} defaultValue={String(editing?.[field.name] ?? "")} /> : field.name === "category" ? <select className="select" name={field.name} defaultValue={String(editing?.[field.name] ?? "event")}>{["announcement", "hackathon", "webinar", "event", "meetup", "internship", "volunteer"].map((item) => <option key={item}>{item}</option>)}</select> : <input className="input" name={field.name} type={field.type ?? "text"} min={field.name === "lessonsCount" ? 1 : undefined} max={field.name === "lessonsCount" ? 100 : undefined} required={field.name === "title"} defaultValue={String(editing?.[field.name] ?? (field.name === "lessonsCount" ? 1 : ""))} />}
        </label>)}
        {error && <p role="alert" style={{ color: "var(--danger)" }}>{error}</p>}
        <button className="button button-primary">Save</button>
      </form>
    </dialog>
    <dialog ref={confirmDialog} className="modal"><div className="stack"><h2 className="card-title">Delete {resource}?</h2><p className="muted">This action cannot be undone.</p><div className="row"><button className="button button-danger" onClick={async () => { await deleteResource(resource, deleting); confirmDialog.current?.close(); }}>Delete permanently</button><button className="button button-ghost" onClick={() => confirmDialog.current?.close()}>Cancel</button></div></div></dialog>
  </>;
}
