/**
 * "Fly to cart": a round thumbnail of the product leaves the tapped button, arcs to the
 * visible cart target (elements marked with data-cart-target) with a small sparkle trail,
 * then the target bounces and a "+1" pops above it.
 */
export function flyToCart(from: HTMLElement | null, image?: string, qty = 1) {
  if (!from || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
  });
  if (!target) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = 64;
  const x0 = a.left + a.width / 2 - size / 2;
  const y0 = a.top + a.height / 2 - size / 2;
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const lift = Math.min(220, 80 + Math.abs(dx) * 0.35);

  const token = document.createElement("div");
  token.setAttribute("aria-hidden", "true");
  Object.assign(token.style, {
    position: "fixed",
    left: `${x0}px`,
    top: `${y0}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "999px",
    background: image ? `#1d0e04 center/cover url("${image}")` : "radial-gradient(circle at 30% 30%, #ffb070, #f26b1d 60%, #c2410c)",
    border: "3px solid #fff",
    boxShadow: "0 14px 34px -8px rgba(242,107,29,.85), 0 0 0 4px rgba(242,107,29,.35)",
    zIndex: "100",
    pointerEvents: "none",
    willChange: "transform, opacity",
  });
  document.body.appendChild(token);

  // Arc keyframes (quadratic curve), rotating and shrinking into the cart.
  const frames: Keyframe[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = dx * t;
    const y = dy * t - lift * 4 * t * (1 - t);
    const s = i === 0 ? 0.4 : 1.15 - 0.85 * t;
    frames.push({ transform: `translate(${x}px, ${y}px) rotate(${t * 540}deg) scale(${s})`, opacity: t > 0.92 ? 0.4 : 1, offset: t });
  }
  const duration = 820;
  token.animate(frames, { duration, easing: "cubic-bezier(.45,.05,.35,1)" }).finished.then(done, done);

  // Sparkle trail.
  for (let k = 1; k <= 6; k++) {
    const t = k / 7;
    const spark = document.createElement("div");
    Object.assign(spark.style, {
      position: "fixed",
      left: `${a.left + a.width / 2 + dx * t - 5}px`,
      top: `${a.top + a.height / 2 + dy * t - lift * 4 * t * (1 - t) - 5}px`,
      width: "10px",
      height: "10px",
      borderRadius: "999px",
      background: k % 2 ? "#ffc53d" : "#f26b1d",
      zIndex: "99",
      pointerEvents: "none",
      opacity: "0",
    });
    document.body.appendChild(spark);
    spark
      .animate([{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.2)" }], {
        duration: 420,
        delay: duration * t * 0.85,
        easing: "ease-out",
      })
      .finished.then(() => spark.remove(), () => spark.remove());
  }

  function done() {
    token.remove();
    target!.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.35) rotate(-10deg)" }, { transform: "scale(.92) rotate(4deg)" }, { transform: "scale(1)" }],
      { duration: 480, easing: "cubic-bezier(.34,1.56,.64,1)" }
    );
    const r = target!.getBoundingClientRect();
    const plus = document.createElement("div");
    plus.textContent = `+${qty}`;
    Object.assign(plus.style, {
      position: "fixed",
      left: `${r.left + r.width / 2 - 16}px`,
      top: `${r.top - 6}px`,
      width: "32px",
      textAlign: "center",
      font: "900 16px var(--font-lilita), sans-serif",
      color: "#f26b1d",
      textShadow: "0 2px 0 #fff",
      zIndex: "100",
      pointerEvents: "none",
    });
    document.body.appendChild(plus);
    plus
      .animate([{ transform: "translateY(0) scale(.6)", opacity: 0 }, { transform: "translateY(-18px) scale(1.2)", opacity: 1, offset: 0.35 }, { transform: "translateY(-34px) scale(1)", opacity: 0 }], {
        duration: 800,
        easing: "ease-out",
      })
      .finished.then(() => plus.remove(), () => plus.remove());
  }
}
