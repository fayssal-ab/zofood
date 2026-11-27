import { SITE } from "@/data/site";

/** Price that always reads "35 DH", also inside Arabic (RTL) text. */
export default function Price({ value, className = "", currency = true }: { value: number; className?: string; currency?: boolean }) {
  return (
    <bdi dir="ltr" className={`whitespace-nowrap tabular-nums ${className}`}>
      {value}
      {currency && <span className="ms-0.5 text-[0.8em]">{SITE.currency}</span>}
    </bdi>
  );
}
