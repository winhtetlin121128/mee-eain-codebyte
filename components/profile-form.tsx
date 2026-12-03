"use client";

import { useState, type FormEvent } from "react";
import { genUploader } from "uploadthing/client";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { saveProfile } from "@/lib/actions/user";

const { uploadFiles } = genUploader<OurFileRouter>();

type ProfileImage = "avatar" | "background";

export function ProfileForm({ name, bio, email, role, avatarUrl: initialAvatarUrl, backgroundUrl: initialBackgroundUrl, onSaved }: { name: string; bio: string; email: string; role: string; avatarUrl: string | null; backgroundUrl: string | null; onSaved?: () => void }) {
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl ?? "");
  const [backgroundUrl, setBackgroundUrl] = useState(initialBackgroundUrl ?? "");
  const [uploading, setUploading] = useState<ProfileImage | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function upload(image: ProfileImage, file?: File) {
    if (!file) return;
    const maxBytes = image === "avatar" ? 4 * 1024 * 1024 : 8 * 1024 * 1024;
    if (!file.type.startsWith("image/")) { setMessage("Choose an image file."); return; }
    if (file.size > maxBytes) { setMessage(`Choose an image smaller than ${image === "avatar" ? "4" : "8"} MB.`); return; }
    setUploading(image);
    setMessage("");
    try {
      const route = image === "avatar" ? "profileAvatar" : "profileBackground";
      const [uploaded] = await uploadFiles(route, { files: [file] });
      if (!uploaded?.ufsUrl) throw new Error("Upload completed without an image URL.");
      if (image === "avatar") setAvatarUrl(uploaded.ufsUrl);
      else setBackgroundUrl(uploaded.ufsUrl);
      setMessage(image === "avatar" ? "Profile photo uploaded. Save to apply it." : "Background uploaded. Save to apply it.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not upload this image. Please try again.");
    } finally {
      setUploading(null);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaving(true);
    setMessage("");
    try {
      await saveProfile({ name: String(data.get("name")), bio: String(data.get("bio")), avatarUrl: avatarUrl || null, backgroundUrl: backgroundUrl || null });
      setMessage("Profile saved.");
      onSaved?.();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  return <form className="panel stack" style={{ maxWidth: 650 }} onSubmit={submit}>
    <label><span className="label">Display name</span><input className="input" name="name" required minLength={2} maxLength={80} defaultValue={name} /></label>
    <label><span className="label">Bio</span><textarea className="textarea" name="bio" maxLength={500} defaultValue={bio} /></label>
    <div className="profile-image-settings">
      <span className="label">Profile photo</span>
      <div className="row profile-image-picker">
        {avatarUrl ? <img className="profile-image-preview" src={avatarUrl} alt="Profile preview" /> : <span className="profile-image-preview profile-image-placeholder">{name.trim().slice(0, 1).toUpperCase()}</span>}
        <input className="input" type="file" accept="image/*" disabled={uploading !== null} onChange={(event) => void upload("avatar", event.currentTarget.files?.[0])} />
        {avatarUrl && <button type="button" className="button button-ghost" disabled={uploading !== null} onClick={() => setAvatarUrl("")}>Remove</button>}
      </div>
      <small className="muted">Images up to 4 MB.</small>
    </div>
    <div className="profile-image-settings">
      <span className="label">Profile background</span>
      {backgroundUrl && <img className="profile-background-preview" src={backgroundUrl} alt="Background preview" />}
      <div className="row profile-image-picker">
        <input className="input" type="file" accept="image/*" disabled={uploading !== null} onChange={(event) => void upload("background", event.currentTarget.files?.[0])} />
        {backgroundUrl && <button type="button" className="button button-ghost" disabled={uploading !== null} onClick={() => setBackgroundUrl("")}>Use default</button>}
      </div>
      <small className="muted">Images up to 8 MB.</small>
    </div>
    <label><span className="label">Email · read-only</span><input className="input" value={email} readOnly /></label>
    <label><span className="label">Role · read-only</span><input className="input" value={role} readOnly /></label>
    <div className="row"><button className="button button-primary" disabled={saving || uploading !== null}>{uploading ? "Uploading image…" : saving ? "Saving…" : "Save profile"}</button><span aria-live="polite" className="muted">{message}</span></div>
  </form>;
}
