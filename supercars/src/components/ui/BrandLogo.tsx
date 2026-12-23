import logo from "@/config/logo.json";

/** The SUPERCARS SY logo, redrawn as lines from the owner's picture, so it is sharp at any size. It takes the colour of the text around it. */
export function BrandLogo({ carOnly = false, className = "", label }: { carOnly?: boolean; className?: string; label?: string }) {
  return (
    <svg viewBox={carOnly ? logo.carViewBox : logo.viewBox} fill="currentColor" className={className} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <path d={logo.car} />
      {!carOnly && <path fillRule="evenodd" d={logo.words} />}
    </svg>
  );
}
