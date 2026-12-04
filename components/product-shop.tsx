"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buyShopProduct, equipProfileBorder, giftShopProduct } from "@/lib/actions/products";

type Border = { id: string; name: string; emoji: string; description: string; priceXp: number; imageUrl: string | null; purchaseMode: string };
type ShopView = "shop" | "collection";

export function ProductShop({ products, ownedById, xp, equippedBorderUrl }: { products: Border[]; ownedById: Record<string, number>; xp: number; equippedBorderUrl: string | null }) {
  const router = useRouter();
  const [view, setView] = useState<ShopView>("shop");
  const [gift, setGift] = useState<Border | null>(null);
  const [email, setEmail] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const collection = products.filter((border) => (ownedById[border.id] ?? 0) > 0);

  async function purchase(border: Border) {
    setBusy(border.id);
    setMessage("");
    try {
      const result = await buyShopProduct(border.id);
      setMessage(`${border.name} added to your collection${result.xpSpent ? ` · ${result.xpSpent} XP spent` : " · free"}.`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not purchase this border.");
    } finally {
      setBusy("");
    }
  }

  async function sendGift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!gift) return;
    setBusy(gift.id);
    setMessage("");
    try {
      const result = await giftShopProduct(gift.id, email, quantity);
      setMessage(`${quantity} ${gift.name}${quantity === 1 ? "" : "s"} sent as a gift${result.xpSpent ? ` · ${result.xpSpent} XP spent` : " · free"}.`);
      setGift(null);
      setEmail("");
      setQuantity(1);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send this border.");
    } finally {
      setBusy("");
    }
  }

  async function equip(border: Border | null) {
    setBusy(border?.id ?? "unequip");
    setMessage("");
    try {
      await equipProfileBorder(border?.id ?? null);
      setMessage(border ? `${border.name} is now on your profile.` : "Profile border removed.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update your profile border.");
    } finally {
      setBusy("");
    }
  }

  function preview(border: Border) {
    return <div className="border-preview" aria-hidden="true">
      <span className="border-preview-avatar">ME</span>
      {border.imageUrl && <img src={border.imageUrl} alt="" />}
    </div>;
  }

  return <div className="border-gallery">
    <header className="border-gallery-hero">
      <div><p className="border-gallery-kicker">Pixel gallery · rewards</p><h1>Style your profile</h1><p>Collect a frame with XP and make your builder avatar yours.</p></div>
      <span className="border-gallery-xp">✦ {xp.toLocaleString()} XP</span>
    </header>

    <div className="border-gallery-tabs" role="group" aria-label="Profile border sections">
      <button type="button" className={view === "shop" ? "active" : ""} aria-pressed={view === "shop"} onClick={() => setView("shop")}>Border shop</button>
      <button type="button" className={view === "collection" ? "active" : ""} aria-pressed={view === "collection"} onClick={() => setView("collection")}>My collection <span>{collection.length}</span></button>
    </div>

    {message && <p className="border-gallery-message" role="status">{message}</p>}

    {view === "shop" ? <section className="border-gallery-section">
      <div className="border-gallery-section-heading"><div><p className="border-gallery-kicker">Five pixel frames</p><h2>Profile borders</h2><p>Buy with XP, gift one, then equip it from your collection.</p></div><span>{products.length} {products.length === 1 ? "design" : "designs"}</span></div>
      {products.length ? <div className="border-gallery-grid">{products.map((border) => <article className="border-gallery-card" key={border.id}>
        {preview(border)}
        <div className="border-gallery-card-copy"><h3>{border.name}</h3><p>{border.description}</p></div>
        <div className="border-gallery-card-footer"><strong>{border.priceXp.toLocaleString()} XP</strong><div className="border-gallery-actions">
          {border.purchaseMode !== "gift" && <button className="button button-primary" disabled={!!busy || xp < border.priceXp} onClick={() => void purchase(border)}>{busy === border.id ? "Buying…" : xp < border.priceXp ? `Need ${Math.max(0, border.priceXp - xp)} XP more` : "Buy border"}</button>}
          {border.purchaseMode !== "purchase" && <button className="button" disabled={!!busy} onClick={() => { setGift(border); setMessage(""); }}>Gift border</button>}
        </div></div>
      </article>)}</div> : <div className="border-gallery-empty">No profile borders are in the gallery yet. Check back for new designs.</div>}
    </section> : <section className="border-gallery-section">
      <div className="border-gallery-section-heading"><div><p className="border-gallery-kicker">Your pixel collection</p><h2>My borders</h2><p>Choose a frame to show on your profile.</p></div>{equippedBorderUrl && <button className="button" disabled={!!busy} onClick={() => void equip(null)}>{busy === "unequip" ? "Removing…" : "Remove equipped border"}</button>}</div>
      {collection.length ? <div className="border-gallery-grid">{collection.map((border) => {
        const isEquipped = !!equippedBorderUrl && equippedBorderUrl === border.imageUrl;
        return <article className={`border-gallery-card${isEquipped ? " is-equipped" : ""}`} key={border.id}>
          {preview(border)}
          <div className="border-gallery-card-copy"><h3>{border.name}</h3><p>{border.description}</p></div>
          <div className="border-gallery-card-footer"><strong>{ownedById[border.id]} owned</strong><button className={`button ${isEquipped ? "" : "button-primary"}`} disabled={!!busy || isEquipped} onClick={() => void equip(border)}>{isEquipped ? "Equipped" : busy === border.id ? "Equipping…" : "Equip on profile"}</button></div>
        </article>;
      })}</div> : <div className="border-gallery-empty">Your collection is empty. Visit the border shop to collect your first frame.</div>}
    </section>}

    {gift && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setGift(null); }}><form className="modal stack" onSubmit={sendGift}>
      <div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">Gift {gift.name}</h2><button type="button" className="button button-ghost" onClick={() => setGift(null)} aria-label="Close">×</button></div>
      <p className="muted">Send a profile frame to another learner. Each border costs {gift.priceXp.toLocaleString()} XP.</p>
      <label><span className="label">Recipient account email</span><input className="input" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label><span className="label">Number of borders</span><input className="input" type="number" min="1" max="10" required value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(10, Number(event.target.value))))} /></label>
      <p className="muted">Total: {(gift.priceXp * quantity).toLocaleString()} XP</p>
      {message && <p role="alert" className="course-error">{message}</p>}
      <button className="button button-primary" disabled={!!busy || xp < gift.priceXp * quantity}>{busy === gift.id ? "Sending…" : xp < gift.priceXp * quantity ? "Not enough XP" : "Send border gift"}</button>
    </form></div>}
  </div>;
}
