"use client";

import { useRef, type ReactNode } from "react";

/**
 * Turns its content a little towards the pointer (mouse, pen or finger) and moves the light on `.board` prints.
 * Only CSS variables change, so React never re-renders. Scrolling with a finger still works (touch-action: pan-y).
 */
export function Tilt({ children, className = "", max = 9, flat = false }: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly max?: number;
  /** No 3D until the pointer is on it (for one large picture; scenes with depth keep it). */
  readonly flat?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    el.dataset.active = "";
    el.style.setProperty("--ry", `${(x - 0.5) * 2 * max}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const rest = () => {
    const el = ref.current;
    if (!el) return;
    delete el.dataset.active;
    for (const name of ["--rx", "--ry", "--mx", "--my"]) el.style.removeProperty(name);
  };
  return (
    <div ref={ref} className={`tilt ${flat ? "tilt-flat" : ""} ${className}`} onPointerMove={move} onPointerLeave={rest} onPointerUp={rest} onPointerCancel={rest}>
      <div className="tilt-plane">{children}</div>
    </div>
  );
}
