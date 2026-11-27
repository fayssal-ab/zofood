/**
 * Zo Food icon set — drawn for the brand (sombrero, grill marks, chili, ZO badge).
 * Duotone: ink outline + orange fill. `active` makes the fill solid.
 */
import type { SVGProps } from "react";

type IconProps = { size?: number; active?: boolean } & Omit<SVGProps<SVGSVGElement>, "ref">;

function Base({ size = 24, active, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-active={active ? "" : undefined}
      className="zo-icon"
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Accent fill: soft when idle, solid brand when active. */
const fill = (active?: boolean, soft = 0.28) => ({ fill: "var(--brand)", fillOpacity: active ? 1 : soft, stroke: "none" });

/** Home: little snack shop wearing a sombrero. */
export function IconHome(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M5 11v8.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V11" />
      <path style={fill(p.active)} d="M10 20.5v-4.5a2 2 0 0 1 4 0v4.5z" />
      <path d="M10 20.5v-4.5a2 2 0 0 1 4 0v4.5" />
      <ellipse style={fill(p.active, 0.45)} cx="12" cy="9.6" rx="9.5" ry="2.2" />
      <ellipse cx="12" cy="9.6" rx="9.5" ry="2.2" />
      <path d="M8.6 9c.4-3.6 1.7-5.5 3.4-5.5S15 5.4 15.4 9" />
      <path d="M9 7.2h6" stroke="var(--gold)" strokeWidth={1.6} />
    </Base>
  );
}

/** Menu: a French tacos with crosshatch grill marks. */
export function IconTacos(p: IconProps) {
  return (
    <Base {...p}>
      <rect style={fill(p.active)} x="3" y="6.5" width="18" height="11" rx="4" />
      <rect x="3" y="6.5" width="18" height="11" rx="4" />
      <path d="M7 6.8 12.5 17.2M11.5 6.8 17 17.2M5 12.5l3.2-5.8M9 17.2l5.4-10.4M13.6 17.2 19 7.2" strokeWidth={1.1} opacity={0.75} />
    </Base>
  );
}

/** Cart: paper takeaway bag with the ZO badge. */
export function IconBag(p: IconProps) {
  return (
    <Base {...p}>
      <path style={fill(p.active)} d="M5 8h14l-1 12.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8z" />
      <path d="M5 8h14l-1 12.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8z" />
      <path d="M8.8 8V6.5a3.2 3.2 0 0 1 6.4 0V8" />
      <circle cx="12" cy="14" r="2.6" fill={p.active ? "#fff" : "none"} />
      <path d="M11 13.3h2l-2 1.5h2" strokeWidth={1.1} stroke={p.active ? "var(--brand)" : "currentColor"} />
    </Base>
  );
}

/** Booking: calendar with a chili pepper. */
export function IconCalendar(p: IconProps) {
  return (
    <Base {...p}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path style={fill(p.active, 0.45)} d="M3.5 8a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v1.5h-17z" />
      <path d="M8 3v4M16 3v4M3.5 9.5h17" />
      <path style={fill(p.active, 0.9)} d="M9 17.5c3.5.3 6-1.4 6.6-4.2.1-.5-.5-.8-.9-.5-1.6 1.4-3.5 2.2-5.6 2.3-.8 0-1.3 1.3-.1 2.4z" />
      <path d="M15.4 12.8c.4-.7.9-1 1.6-1" strokeWidth={1.4} stroke="#2f9b3c" />
    </Base>
  );
}

/** Info: map pin with the ZO badge. */
export function IconPin(p: IconProps) {
  return (
    <Base {...p}>
      <path style={fill(p.active)} d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.6" fill={p.active ? "#fff" : "none"} />
    </Base>
  );
}

/** Delivery scooter with a food box. */
export function IconScooter(p: IconProps) {
  return (
    <Base {...p}>
      <rect style={fill(p.active, 0.5)} x="3" y="6" width="7" height="6" rx="1.2" />
      <rect x="3" y="6" width="7" height="6" rx="1.2" />
      <circle cx="6" cy="17.5" r="2.5" />
      <circle cx="18" cy="17.5" r="2.5" />
      <path d="M8.5 17.5h6l2-7h2.5M16.5 10.5 15 6h-2" />
    </Base>
  );
}

/** Gratiné: flame. */
export function IconFlame(p: IconProps) {
  return (
    <Base {...p}>
      <path style={fill(p.active, 0.5)} d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.2 3.4-8.3.2-.6 1-.7 1.3-.1.6 1.1 1 2.3 1 3.6 1-1 1.6-2.4 1.8-4 .1-.6.8-.8 1.2-.4 2.4 2.4 4.3 5.4 4.3 9.2 0 3.6-2.6 6.2-6.5 6.2z" />
      <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.2 3.4-8.3.2-.6 1-.7 1.3-.1.6 1.1 1 2.3 1 3.6 1-1 1.6-2.4 1.8-4 .1-.6.8-.8 1.2-.4 2.4 2.4 4.3 5.4 4.3 9.2 0 3.6-2.6 6.2-6.5 6.2z" />
      <path d="M12 21c-1.7 0-2.8-1.1-2.8-2.7 0-1.6 1.4-2.6 2.8-4.3 1.4 1.7 2.8 2.7 2.8 4.3 0 1.6-1.1 2.7-2.8 2.7z" fill="var(--gold)" stroke="none" />
    </Base>
  );
}

/** Fries cup. */
export function IconFries(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M8 10 7 3.5M10.5 10l-.2-7.5M13.5 10l.4-6.8M16 10l1.3-5.6" stroke="var(--gold)" strokeWidth={2.2} />
      <path style={fill(p.active, 0.9)} d="M5.5 9.5h13l-1.6 10.7a1 1 0 0 1-1 .8H8.1a1 1 0 0 1-1-.8z" />
      <path d="M5.5 9.5h13l-1.6 10.7a1 1 0 0 1-1 .8H8.1a1 1 0 0 1-1-.8z" />
      <path d="M9.5 15.5a2.5 2.5 0 0 0 5 0" />
    </Base>
  );
}

/** WhatsApp-style chat bubble with a tacos inside (brand twist for "order via chat"). */
export function IconChat(p: IconProps) {
  return (
    <Base {...p}>
      <path style={fill(p.active)} d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <rect x="8" y="9.5" width="8" height="5" rx="2" />
      <path d="M10 9.6l2.4 4.8M12.6 9.6 15 14.4" strokeWidth={1} />
    </Base>
  );
}

/** Steps: pick (hand + tacos), check (receipt), send (paper plane with chili). */
export function IconReceipt(p: IconProps) {
  return (
    <Base {...p}>
      <path style={fill(p.active)} d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21z" />
      <path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21z" />
      <path d="M9 8h6M9 11.5h6M9 15h3.5" />
    </Base>
  );
}

export function IconSend(p: IconProps) {
  return (
    <Base {...p}>
      <path style={fill(p.active)} d="M20.5 3.5 3.5 10.6l6.6 2.8 2.8 6.6z" />
      <path d="M20.5 3.5 3.5 10.6l6.6 2.8 2.8 6.6zM20.5 3.5 10.1 13.4" />
    </Base>
  );
}
