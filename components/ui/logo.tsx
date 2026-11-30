import Link from "next/link";
export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Mee-Eain home">
      <svg className="logo-mark" viewBox="0 0 24 30" aria-hidden="true">
        <path d="M8 1.5h8v5h3v21H5v-21h3z" fill="#07090b" stroke="#e6e8e9" strokeWidth="1.2" />
        <path d="M7 8h10v18H7z" fill="#f4c85f" />
        <path d="M8 9h8v16H8z" fill="url(#bottle-gold)" />
        <path d="M10.5 11h2v10h-2z" fill="#fff5d6" opacity=".92" />
        <defs>
          <linearGradient id="bottle-gold" x1="8" y1="8" x2="17" y2="25" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff0a8" />
            <stop offset=".48" stopColor="#f6d36d" />
            <stop offset="1" stopColor="#b88425" />
          </linearGradient>
        </defs>
      </svg>
      <span>MEE-EAIN</span>
    </Link>
  );
}
