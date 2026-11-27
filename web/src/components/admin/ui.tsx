"use client";

/* Shared building blocks for the admin dashboard. */

export function Card({ title, action, children, className = "" }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-line bg-card p-4 shadow-[0_10px_30px_-22px_rgba(43,23,8,0.5)] lg:p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-extrabold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Toggle({ on, onChange, label, tone = "brand" }: { on: boolean; onChange: (v: boolean) => void; label?: string; tone?: "brand" | "green" }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${on ? (tone === "green" ? "bg-[#1fa855]" : "bg-brand") : "bg-ink/20"}`}
    >
      <span className={`absolute h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "start-6" : "start-1"}`} />
    </button>
  );
}

export function NumberInput({ value, onCommit, className = "", suffix = "DH" }: { value: number | null; onCommit: (v: number) => void; className?: string; suffix?: string }) {
  return (
    <label className={`flex h-10 items-center rounded-xl border border-line bg-cream px-2 focus-within:border-brand ${className}`}>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        defaultValue={value ?? ""}
        key={value ?? "x"}
        onBlur={(e) => {
          const v = Math.round(Number(e.target.value));
          if (e.target.value !== "" && v !== value) onCommit(v);
        }}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        className="w-full min-w-0 bg-transparent text-end font-extrabold tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <span className="ms-1 text-[11px] font-bold text-ink-soft">{suffix}</span>
    </label>
  );
}

export const inputCls = "h-11 w-full rounded-xl border border-line bg-cream px-3 font-bold outline-none focus:border-brand focus:bg-card";

export function Btn({ children, tone = "brand", className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "brand" | "ink" | "ghost" | "danger" }) {
  const tones = {
    brand: "bg-brand text-white shadow-[0_10px_24px_-10px_rgba(242,107,29,0.8)] hover:brightness-105",
    ink: "bg-ink text-white hover:bg-ink/90",
    ghost: "bg-cream text-ink hover:bg-brand-soft",
    danger: "bg-[#c8341e]/10 text-[#c8341e] hover:bg-[#c8341e] hover:text-white",
  };
  return (
    <button {...rest} className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-extrabold transition active:scale-[0.97] disabled:opacity-50 ${tones[tone]} ${className}`}>
      {children}
    </button>
  );
}
