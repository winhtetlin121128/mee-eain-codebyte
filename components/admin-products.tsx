"use client";

import { genUploader } from "uploadthing/client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { saveShopProduct } from "@/lib/actions/products";

const { uploadFiles } = genUploader<OurFileRouter>();
type Border = { id: string; name: string; emoji: string; description: string; priceXp: number; imageUrl: string | null; purchaseMode: string; isActive: boolean };
type Draft = Omit<Border, "id" | "imageUrl" | "purchaseMode"> & { id?: string; imageUrl: string; purchaseMode: string };
const blank = (): Draft => ({ name: "", emoji: "✦", description: "", priceXp: 100, imageUrl: "", purchaseMode: "both", isActive: true });

export function AdminProducts({ products }: { products: Border[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  function edit(border?: Border) {
    setDraft(border ? { ...border, imageUrl: border.imageUrl ?? "" } : blank());
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    if (!draft.imageUrl) { setMessage("Upload a transparent PNG border before saving."); return; }
    setSaving(true);
    setMessage("");
    try {
      await saveShopProduct(draft);
      setDraft(null);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this profile border.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadBorder(file?: File) {
    if (!file || !draft) return;
    if (file.type !== "image/png") { setMessage("Choose a PNG image."); return; }
    if (file.size > 2 * 1024 * 1024) { setMessage("PNG files must be 2 MB or smaller."); return; }
    setUploading(true);
    setMessage("");
    try {
      const [uploaded] = await uploadFiles("productIcon", { files: [file] });
      if (!uploaded?.ufsUrl) throw new Error("Upload completed without an image URL.");
      setDraft((current) => current ? { ...current, imageUrl: uploaded.ufsUrl } : current);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not upload this PNG. Check UploadThing configuration.");
    } finally {
      setUploading(false);
    }
  }

  function borderPreview(imageUrl: string | null, label: string) {
    return <div className="border-preview" role="img" aria-label={`${label} profile border preview`}>
      <span className="border-preview-avatar">ME</span>
      {imageUrl && <img src={imageUrl} alt="" />}
    </div>;
  }

  return <div className="stack border-admin-page">
    <div className="row border-admin-heading"><div><p className="eyebrow">Profile cosmetics</p><h1 className="page-title">Border gallery</h1><p className="muted">Upload transparent PNG frames that learners can buy, gift, and wear on their profile.</p></div><button className="button button-primary" onClick={() => edit()}>Add border</button></div>
    {products.length ? <div className="border-gallery-grid">{products.map((border) => <article className="border-gallery-card" key={border.id}>
      {borderPreview(border.imageUrl, border.name)}
      <div className="border-gallery-card-copy"><h2>{border.name}</h2><p>{border.description}</p></div>
      <div className="border-gallery-card-footer"><strong>{border.priceXp.toLocaleString()} XP</strong><span className="muted">{border.isActive ? "In gallery" : "Hidden"}</span></div>
      <p className="border-admin-mode">{border.purchaseMode === "both" ? "Buy and gift" : border.purchaseMode === "gift" ? "Gift only" : "Buy only"}</p>
      <button className="button" onClick={() => edit(border)}>Edit border</button>
    </article>)}</div> : <div className="border-gallery-empty">No profile borders yet. Upload your first transparent PNG frame.</div>}

    {draft && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving && !uploading) setDraft(null); }}><form className="modal stack" onSubmit={submit}>
      <div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">{draft.id ? "Edit profile border" : "Create a profile border"}</h2><button type="button" className="button button-ghost" onClick={() => setDraft(null)} aria-label="Close">×</button></div>
      <label><span className="label">Border name</span><input className="input" value={draft.name} maxLength={80} required onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
      <label><span className="label">Description</span><textarea className="textarea" value={draft.description} maxLength={500} required onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
      <label><span className="label">Price in XP</span><input className="input" type="number" min="0" max="1000000" required value={draft.priceXp} onChange={(event) => setDraft({ ...draft, priceXp: Number(event.target.value) })} /></label>
      <div className="border-upload-field"><span className="label">Transparent border PNG · max 2 MB</span><div className="border-upload-row"><input className="input" type="file" accept="image/png,.png" disabled={uploading} onChange={(event) => void uploadBorder(event.currentTarget.files?.[0])} />{borderPreview(draft.imageUrl || null, "Uploaded")}</div><small className="muted">Leave the center transparent so the learner’s profile photo shows through.</small>{draft.imageUrl && <button type="button" className="button button-ghost" onClick={() => setDraft({ ...draft, imageUrl: "" })}>Remove PNG</button>}</div>
      <label><span className="label">How can users get it?</span><select className="select" value={draft.purchaseMode} onChange={(event) => setDraft({ ...draft, purchaseMode: event.target.value })}><option value="purchase">Buy only</option><option value="gift">Gift only</option><option value="both">Buy and gift</option></select></label>
      <label className="row"><input type="checkbox" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })} />Show in border gallery</label>
      {message && <p role="alert" className="course-error">{message}</p>}
      <button className="button button-primary" disabled={saving || uploading}>{uploading ? "Uploading PNG…" : saving ? "Saving…" : "Save border"}</button>
    </form></div>}
  </div>;
}
