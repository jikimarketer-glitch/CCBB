export function BrandTagline({ className = "", vertical = false }: { className?: string; vertical?: boolean }) {
  const emphasis = "text-coral";

  return (
    <span
      className={`${vertical ? "inline-flex flex-col leading-tight" : "inline-flex flex-wrap gap-x-1"} text-xs font-bold tracking-normal text-bluegray ${className}`}
    >
      <span>
        <span className={emphasis}>C</span>onflict
      </span>
      <span>
        <span className={emphasis}>C</span>heck,
      </span>
      <span>
        <span className={emphasis}>B</span>etter
      </span>
      <span>
        <span className={emphasis}>B</span>ond
      </span>
    </span>
  );
}
