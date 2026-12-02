"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { buyShopProduct, giftShopProduct } from "@/lib/actions/products";

type Product = { id: string; name: string; emoji: string; description: string; priceXp: number; imageUrl: string | null; purchaseMode: string };

export function ProductShop({ products, xp }: { products: Product[]; xp: number }) {
  const router = useRouter();
  const [gift, setGift] = useState<Product | null>(null);
  const [email, setEmail] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function purchase(product: Product) {
    setBusy(product.id);
    setMessage("");
    try {
      const result = await buyShopProduct(product.id);
      setMessage(`${product.name} added to your inventory${result.xpSpent ? ` · ${result.xpSpent} XP spent` : " · free"}.`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not purchase this product.");
    } finally {
      setBusy("");
    }
  }

  async function sendGift(event: React.FormEvent<HTMLFormElement>) {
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
      setMessage(error instanceof Error ? error.message : "Could not send this gift.");
    } finally {
      setBusy("");
    }
  }

  return <div className="stack"><div className="row product-shop-heading"><div><p className="eyebrow">Collect a little joy</p><h1 className="page-title">Product shop</h1><p className="muted">Spend your learning XP on keepsakes, or send a gift to another learner.</p></div><span className="badge product-xp-balance">⚡ {xp.toLocaleString()} XP</span></div>{message && <p className="panel product-shop-message" role="status">{message}</p>}{products.length ? <div className="grid grid-3">{products.map((product) => <article className="panel product-card stack" key={product.id}><div className="product-card-art">{product.imageUrl ? <img src={product.imageUrl} alt="" /> : <span>{product.emoji}</span>}</div><div><h2 className="card-title">{product.name}</h2><p className="muted">{product.description}</p></div><div className="row product-card-price"><span className="badge">{product.priceXp.toLocaleString()} XP</span><small className="muted">{product.purchaseMode === "gift" ? "Gift only" : product.purchaseMode === "both" ? "Buy or gift" : "Buy only"}</small></div>{product.purchaseMode !== "gift" && <button className="button button-primary" disabled={busy === product.id || xp < product.priceXp} onClick={() => void purchase(product)}>{busy === product.id ? "Working…" : xp < product.priceXp ? "Not enough XP" : "Buy for myself"}</button>}{product.purchaseMode !== "purchase" && <button className={`button ${product.purchaseMode === "gift" ? "button-primary" : ""}`} disabled={!!busy} onClick={() => { setGift(product); setMessage(""); }}>Buy as a gift</button>}</article>)}</div> : <div className="empty">The shop is waiting for its first products.</div>}{gift && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setGift(null); }}><form className="modal stack" onSubmit={sendGift}><div className="row" style={{ justifyContent: "space-between" }}><h2 className="card-title">Gift {gift.name}</h2><button type="button" className="button button-ghost" onClick={() => setGift(null)} aria-label="Close">×</button></div><p className="muted">The gift will be added to the recipient’s inventory. You’ll spend {gift.priceXp.toLocaleString()} XP per item.</p><label><span className="label">Recipient account email</span><input className="input" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label><label><span className="label">Number of items (up to 10)</span><input className="input" type="number" min="1" max="10" required value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(10, Number(event.target.value))))} /></label><p className="muted">Total: {(gift.priceXp * quantity).toLocaleString()} XP</p>{message && <p role="alert" className="course-error">{message}</p>}<button className="button button-primary" disabled={!!busy || xp < gift.priceXp * quantity}>{busy === gift.id ? "Sending…" : "Send gift"}</button></form></div>}</div>;
}
