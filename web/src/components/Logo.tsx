/** Zo Food mark: orange badge with "ZO" under a little sombrero (from the flyer's spirit). */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="35" r="26" fill="#f26b1d" />
      <circle cx="32" cy="35" r="22" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="3 4" />
      {/* sombrero */}
      <ellipse cx="32" cy="14" rx="22" ry="5" fill="#8a4a1c" />
      <path d="M22 14c1-8 5-11 10-11s9 3 10 11z" fill="#c26a2a" />
      <path d="M22.6 11.5h18.8" stroke="#ffc53d" strokeWidth="2.2" />
      <text x="32" y="47" textAnchor="middle" fontFamily="'Lilita One', 'Arial Black', sans-serif" fontSize="22" fill="#fff">
        ZO
      </text>
    </svg>
  );
}

export function Logo({ light = false, size = 38 }: { light?: boolean; size?: number }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark size={size} />
      <span className={`font-display leading-none tracking-wide transition-colors ${light ? "text-white" : "text-ink"} ${size > 40 ? "text-[28px]" : "text-[22px]"}`} dir="ltr">
        Zo<span className="text-brand">Food</span>
      </span>
    </span>
  );
}
