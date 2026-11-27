/**
 * "Fly to cart": a brand-orange token travels from the tapped button to the visible
 * cart target (elements marked with data-cart-target), then the target bumps.
 */
export function flyToCart(from: HTMLElement | null) {
  if (!from || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
  });
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const token = document.createElement("div");
  token.setAttribute("aria-hidden", "true");
  Object.assign(token.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - 18}px`,
    top: `${a.top + a.height / 2 - 18}px`,
    width: "36px",
    height: "36px",
    borderRadius: "999px",
    background: "radial-gradient(circle at 30% 30%, #ffb070, #f26b1d 60%, #c2410c)",
    boxShadow: "0 10px 30px -6px rgba(242,107,29,.9)",
    zIndex: "100",
    pointerEvents: "none",
  });
  document.body.appendChild(token);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  token
    .animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(1.25)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0.6 },
      ],
      { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" }
    )
    .finished.then(() => {
      token.remove();
      target.animate([{ transform: "scale(1)" }, { transform: "scale(1.25) rotate(-8deg)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
    })
    .catch(() => token.remove());
}
