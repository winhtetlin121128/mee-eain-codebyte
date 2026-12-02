"use client";

import { genUploader } from "uploadthing/client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { saveShopProduct } from "@/lib/actions/products";

const { uploadFiles } = genUploader<OurFileRouter>();
type Product = { id: string; name: string; emoji: string; description: string; priceXp: number; imageUrl: string | null; purchaseMode: string; isActive: boolean };
type Draft = Omit<Product, "id" | "imageUrl" | "purchaseMode"> & { id?: string; imageUrl: string; purchaseMode: string };
const blank = (): Draft => ({ name: "", emoji: "🎁", description: "", priceXp: 100, imageUrl: "", purchaseMode: "both", isActive: true });

export function AdminProducts({ products }: { products: Product[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  function edit(product?: Product) {
    setDraft(product ? { ...product, imageUrl: product.imageUrl ?? "" } : blank());
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    setSaving(true);
    setMessage("");
    try {
      await saveShopProduct(draft);
      setDraft(null);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this product.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadIcon(file?: File) {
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

  return <div className="stack">
    <div className="row" style={{ justifyContent: "space-between" }}><div><p className="eyebrow">Store management</p><h1 className="page-title">Products</h1></div><button className="button button-primary" onClick={() => edit()}>Add product</button></div>
    <div className="grid grid-3">{products.map((product) => <article className="panel product-admin-card stack" key={product.id}><div className="product-icon">{product.imageUrl ? <img src={product.imageUrl} alt="" /> : product.emoji}</div><div><h2 className="card-title">{product.name}</h2><p className="muted">{product.description}</p></div><div className="row" style={{ justifyContent: "space-between" }}><span className="badge">{product.priceXp.toLocaleString()} XP</span><span className="muted">{product.isActive ? "In shop" : "Hidden"}</span></div><span className="muted">{product.purchaseMode === "both" ? "Buy and gift" : product.purchaseMode === "gift" ? "Gift only" : "Buy only"}</span><button className="button" onClick={() => edit(product)}>Edit product</button></article>)}</div>
    {!products.length && <div className="empty">No products yet. Add a few gifts to open the shop.</div>}
    {draft && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving && !uploading) setDraft(null); }}><form className="modal stack" onSubmit={submit}><div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">{draft.id ? "Edit product" : "Add a product"}</h2><button type="button" className="button button-ghost" onClick={() => setDraft(null)} aria-label="Close">×</button></div><label><span className="label">Product name</span><input className="input" value={draft.name} maxLength={80} required onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label><label><span className="label">Description</span><textarea className="textarea" value={draft.description} maxLength={500} required onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label><label><span className="label">Price in XP</span><input className="input" type="number" min="0" max="1000000" required value={draft.priceXp} onChange={(event) => setDraft({ ...draft, priceXp: Number(event.target.value) })} /></label><label><span className="label">Fallback emoji</span><input className="input" value={draft.emoji} maxLength={12} onChange={(event) => setDraft({ ...draft, emoji: event.target.value })} /></label><div><span className="label">Product PNG icon (max 2 MB)</span><div className="row product-upload-row"><input className="input" type="file" accept="image/png,.png" disabled={uploading} onChange={(event) => void uploadIcon(event.target.files?.[0])} /><span className="product-icon product-icon-preview">{draft.imageUrl ? <img src={draft.imageUrl} alt="Product icon preview" /> : draft.emoji}</span></div>{draft.imageUrl && <button type="button" className="button button-ghost" onClick={() => setDraft({ ...draft, imageUrl: "" })}>Remove uploaded icon</button>}</div><label><span className="label">How can users get it?</span><select className="select" value={draft.purchaseMode} onChange={(event) => setDraft({ ...draft, purchaseMode: event.target.value as Draft["purchaseMode"] })}><option value="purchase">Buy only</option><option value="gift">Gift only</option><option value="both">Buy and gift</option></select></label><label className="row"><input type="checkbox" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })} />Show in user shop</label>{message && <p role="alert" className="course-error">{message}</p>}<button className="button button-primary" disabled={saving || uploading}>{uploading ? "Uploading PNG…" : saving ? "Saving…" : "Save product"}</button></form></div>}
  </div>;
}
