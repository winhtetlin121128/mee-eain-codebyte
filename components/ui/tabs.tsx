"use client";
import { useState, type ReactNode } from "react";
export function Tabs({ items }: { items: Array<{ label: string; content: ReactNode }> }) { const [active, setActive] = useState(0); return <div><div className="row" role="tablist" aria-label="Sections">{items.map((item, index) => <button role="tab" aria-selected={index === active} className={`chip ${index === active ? "active" : ""}`} key={item.label} onClick={() => setActive(index)}>{item.label}</button>)}</div><section role="tabpanel" style={{ marginTop: 18 }}>{items[active]?.content}</section></div>; }
