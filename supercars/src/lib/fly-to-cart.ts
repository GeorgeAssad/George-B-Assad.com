/* The "it is in your cart now" moment: a small copy of the picture flies to the cart button.
 * Decoration only. Resolves when it lands (at once if motion is reduced or nothing can be drawn). */

export function flyToCart(from: Element | null, imageSrc: string): Promise<void> {
  const target = document.querySelector('header button[aria-label^="Open cart"]');
  if (!from || !target || typeof target.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || !b.width) return Promise.resolve();

  const width = Math.min(150, a.width);
  const height = width * 1.5;
  const img = document.createElement("img");
  img.src = imageSrc;
  img.alt = "";
  img.className = "fly";
  img.setAttribute("aria-hidden", "true");
  const startX = a.left + a.width / 2 - width / 2;
  const startY = Math.max(8, Math.min(window.innerHeight - height - 8, a.top + a.height / 2 - height / 2));
  Object.assign(img.style, { left: `${startX}px`, top: `${startY}px`, width: `${width}px`, height: `${height}px` });
  document.body.appendChild(img);

  const dx = b.left + b.width / 2 - (startX + width / 2);
  const dy = b.top + b.height / 2 - (startY + height / 2);
  const flight = img.animate(
    [
      { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 90}px) scale(0.75) rotate(-8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.08) rotate(6deg)`, opacity: 0.4 },
    ],
    { duration: 720, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "forwards" },
  );
  return new Promise((resolve) => {
    let landed = false;
    const done = () => {
      if (landed) return;
      landed = true;
      img.remove();
      target.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      resolve();
    };
    flight.onfinish = done;
    flight.oncancel = done;
    // A background tab may never finish the animation: the cart must still open.
    window.setTimeout(done, 1200);
  });
}
