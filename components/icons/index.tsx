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
  shield: <><path d="m12 2 9 3v6c0 5.7-3.8 9.6-9 11.5C6.8 20.6 3 16.7 3 11V5l9-3Z"/><path d="m8 12 2.5 2.5L16.5 9"/></>,
  database: <><ellipse cx="12" cy="5" rx="8.5" ry="3"/><path d="M3.5 5v14c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3V5M3.5 12c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3"/></>,
  chart: <><path d="M4 20V12h4v8M10 20V4h4v16M16 20V8h4v12M2 22h20"/></>,
  terminal: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/></>,
  robot: <><rect x="4" y="8" width="16" height="13" rx="3"/><path d="M12 3v5M8 13h.01M16 13h.01M9 17h6M2 12v5m20-5v5"/><circle cx="12" cy="3" r="1"/></>,
  palette: <><path d="M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 1.8-4.2 1.5 1.5 0 0 1 1.1-2.6H19a3 3 0 0 0 3-3c0-4.5-4.5-8.2-10-8.2Z"/><circle cx="7.5" cy="11" r=".8"/><circle cx="11" cy="7.5" r=".8"/><circle cx="16" cy="8.5" r=".8"/></> ,
  cloud: <><path d="M7 19h11a4 4 0 0 0 .2-8A6 6 0 0 0 6.5 9 5 5 0 0 0 7 19Z"/></>,
  network: <><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="3"/><path d="m8 8 2.5 7m5-7-2.5 7M8.5 6h7"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18M5 7h14m-14 10h14"/></>,
  atom: <><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/></>,
  branch: <><circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="16" r="2.5"/><path d="M6 7.5v9M8.5 7.5c0 6.5 7 1.5 7 6"/></>,
  puzzle: <><path d="M4 4h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 0 0 5v5h-6a2.5 2.5 0 1 0-5 0H4v-6a2.5 2.5 0 1 0 0-5V4Z"/></>,
  book: <><path d="M3 5h6a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H3V5Zm18 0h-6a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h6V5Z"/></>,
  youtube: <><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" stroke="none"/><path d="m10 9 5 3-5 3V9Z" fill="#fff" stroke="none"/></>,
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
