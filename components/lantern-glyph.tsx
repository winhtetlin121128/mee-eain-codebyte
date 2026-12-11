export function LanternGlyph({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 40" role="img" aria-label="Pixel lantern" shapeRendering="crispEdges">
    <path d="M13 1h6v3h-6zM11 4h10v3H11z" fill="#f8d98a" />
    <path d="M8 7h16v3h3v18h-3v3H8v-3H5V10h3z" fill="#9b6330" />
    <path d="M9 10h14v18H9z" fill="#f3b84d" />
    <path d="M12 12h8v14h-8z" fill="#ffe69a" />
    <path d="M5 13h3v12H5zM24 13h3v12h-3zM11 30h10v3H11zM13 33h6v3h-6z" fill="#7b4c2c" />
    <path d="M14 36h4v3h-4z" fill="#e7ac45" />
  </svg>;
}
