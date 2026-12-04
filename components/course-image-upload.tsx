"use client";

import { useState } from "react";
import { genUploader } from "uploadthing/client";
import type { OurFileRouter } from "@/app/api/uploadthing/core";

const { uploadFiles } = genUploader<OurFileRouter>();

export function CourseImageUpload({ initialUrl = "" }: { initialUrl?: string }) {
  const [imageUrl, setImageUrl] = useState(initialUrl);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Choose an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage("Choose an image smaller than 2 MB.");
      return;
    }

    setUploading(true);
    setMessage("");
    try {
      const [uploaded] = await uploadFiles("courseIcon", { files: [file] });
      if (!uploaded?.ufsUrl) throw new Error("Upload completed without an image URL.");
      setImageUrl(uploaded.ufsUrl);
      setMessage("Icon uploaded. Save the course to apply it.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not upload this image.");
    } finally {
      setUploading(false);
    }
  }

  return <div className="course-image-upload">
    <span className="label">Course icon</span>
    <input type="hidden" name="imageUrl" value={imageUrl} />
    <div className="row course-image-picker">
      {imageUrl ? <img className="course-image-preview" src={imageUrl} alt="Course icon preview" /> : <span className="course-image-preview course-image-placeholder" aria-hidden="true">✦</span>}
      <input className="input" type="file" accept="image/*" disabled={uploading} aria-label="Upload course icon" onChange={(event) => void upload(event.currentTarget.files?.[0])} />
      {imageUrl && <button type="button" className="button button-ghost" disabled={uploading} onClick={() => { setImageUrl(""); setMessage("Icon removed. Save the course to apply the change."); }}>Remove</button>}
    </div>
    <small className="muted">Upload a square image up to 2 MB. It appears on the learner course card.</small>
    {message && <small role="status" className="muted">{message}</small>}
  </div>;
}
