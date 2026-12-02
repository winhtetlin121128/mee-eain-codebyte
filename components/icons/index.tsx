import type { ReactNode, SVGProps } from "react";
type IconProps = SVGProps<SVGSVGElement>;
export function SearchIcon(props: IconProps) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>; }
export function MenuIcon(props: IconProps) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}><path d="M3 6h18M3 12h18M3 18h18"/></svg>; }
export function CloseIcon(props: IconProps) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}><path d="m6 6 12 12M18 6 6 18"/></svg>; }
export function ArrowRightIcon(props: IconProps) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}><path d="M4 12h15m-6-6 6 6-6 6"/></svg>; }

const paths = {
  overview: <><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></>,
  courses: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8"/></>,
  profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  inventory: <><path d="m3 7 9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/></>,
  products: <><path d="m4 7 8-4 8 4-8 4z"/><path d="M4 7v10l8 4 8-4V7"/><path d="M12 11v10"/><path d="M8 5l8 4"/></>,
  bottle: <><path d="M9 3h6M10 3v5l-3.5 4.2A4 4 0 0 0 5.5 15v4A2 2 0 0 0 7.5 21h9a2 2 0 0 0 2-2v-4a4 4 0 0 0-1-2.8L14 8V3"/><path d="M7 15h10"/></>,
  achievement: <><path d="M8 21h8M12 17v4"/><circle cx="12" cy="9" r="6"/><path d="m9.5 9 1.7 1.7L15 7"/></>,
  chat: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/></>,
  community: <><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20a6 6 0 0 1 12 0m0-4a5 5 0 0 1 6 4"/></>,
  activities: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M4 4l2 2"/></>,
  post: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.2a4 4 0 0 1 0 7.6"/></>,
  jobs: <><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/></>,
  game: <><path d="M6 12h4m4 0h4M8 10v4m8-4v4"/><path d="M5 7h14a3 3 0 0 1 2.9 3.8l-1.3 5a3 3 0 0 1-4.8 1.5L13 15h-2l-2.8 2.3a3 3 0 0 1-4.8-1.5l-1.3-5A3 3 0 0 1 5 7z"/></>,
  report: <><path d="M12 3 2.8 19h18.4z"/><path d="M12 9v4m0 3h.01"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/></>,
  spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2zM19 16l1 2.5 2 1-2 1-1 2.5-1-2.5-2-1 2-1z"/></>,
  code: <><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-2-11-4 14"/></>,
  sailboat: <><path d="M12 3v11M12 4l6 9h-6M10.5 8 6 13h4.5"/><path d="m3 17 2 2h14l2-2-2 4H5z"/></>,
} satisfies Record<string, ReactNode>;

export type AppIconName = keyof typeof paths;
export function AppIcon({ name, ...props }: IconProps & { name: AppIconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}

const symbols: Record<string, AppIconName> = {
  "💻": "code", "🧑‍💻": "code", "🎨": "spark", "🖍️": "spark", "🧭": "compass", "🔎": "compass", "📈": "overview", "📊": "overview", "📚": "courses", "🤝": "users", "🚀": "spark", "⚙️": "overview", "✨": "spark", "💌": "chat", "🌱": "courses", "⭐": "achievement", "🍾": "bottle", "⛵": "sailboat",
};
export function SymbolIcon({ symbol, className }: IconProps & { symbol: string }) {
  const name = symbols[symbol];
  if (!name) return <span className={`emoji-fallback ${className ?? ""}`} aria-hidden="true">{symbol}</span>;
  return <span className={`emoji-icon ${className ?? ""}`} aria-hidden="true"><AppIcon name={name} className="icon" /></span>;
}
