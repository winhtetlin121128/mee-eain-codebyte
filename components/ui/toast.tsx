"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
type Toast = { id: number; message: string; tone: "success" | "error" };
type ToastApi = { showToast: (message: string, tone?: Toast["tone"]) => void };
const Context = createContext<ToastApi | null>(null);
export function ToastProvider({ children }: { children: ReactNode }) { const [toasts, setToasts] = useState<Toast[]>([]); const showToast = useCallback((message: string, tone: Toast["tone"] = "success") => { const id = Date.now() + Math.random(); setToasts((current) => [...current, { id, message, tone }]); window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3500); }, []); const value = useMemo(() => ({ showToast }), [showToast]); return <Context.Provider value={value}>{children}<div aria-live="polite" aria-atomic="true" style={{ position: "fixed", bottom: 18, right: 18, zIndex: 40, display: "grid", gap: 8 }}>{toasts.map((toast) => <div className="panel" key={toast.id} role="status" style={{ borderColor: toast.tone === "error" ? "var(--danger)" : "var(--green)" }}>{toast.message}</div>)}</div></Context.Provider>; }
export function useToast() { const value = useContext(Context); if (!value) throw new Error("useToast must be used inside ToastProvider."); return value; }
