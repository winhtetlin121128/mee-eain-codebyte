export function MeeEainMascot({ className = "", label = "A flying cat carrying a lantern" }: { className?: string; label?: string }) {
  return <div className={`home-hero-cat ${className}`.trim()} role="img" aria-label={label}>
    {Array.from({ length: 9 }, (_, index) => <img className="home-hero-cat-frame" key={index} src={`/lantern-cat/lantern-cat-frame-${String(index + 1).padStart(2, "0")}.png`} alt="" aria-hidden="true" style={{ animationDelay: `${index * -0.11}s` }} />)}
  </div>;
}
