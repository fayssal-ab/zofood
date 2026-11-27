import { IconFlame } from "./icons";

/** Four-point spark (brand ornament used instead of emoji stars). */
export function Spark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 1.5c.6 4.9 2.7 8.4 10.5 10.5-7.8 2.1-9.9 5.6-10.5 10.5C11.4 17.6 9.3 14.1 1.5 12 9.3 9.9 11.4 6.4 12 1.5z" />
    </svg>
  );
}

/** "Top" / "Nouveau" product badge with a brand icon. */
export default function Badge({ kind, label }: { kind?: "best" | "new"; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      {kind === "best" ? <IconFlame size={13} active className="text-white" /> : <Spark className="h-3 w-3 text-gold" />}
      {label}
    </span>
  );
}
