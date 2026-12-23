import { OwnPoster } from "@/components/posters/OwnPoster";
import { Button } from "@/components/ui/Button";
import { IconArrow } from "@/components/ui/icons";

/** The way on for everybody whose car is not in the list. */
export function OwnCarBand({ className = "" }: { className?: string }) {
  return (
    <section aria-labelledby="own-title" className={`gallery-dark scope-dark grid items-center gap-x-8 rounded-[var(--lg-radius-xl)] sm:grid-cols-[1.1fr_0.9fr] ${className}`}>
      <div className="slats" aria-hidden="true" />
      <div className="glow inset-y-[-20%] right-[-4%] w-[60%]" aria-hidden="true" />
      <div className="px-6 pb-2 pt-9 sm:px-10 sm:py-14 lg:pl-14">
        <h2 id="own-title" className="h-display h-section">Not in the list?</h2>
        <p className="lead mt-3 max-w-[34ch]">Type your car, its year and its colour. You see the poster at once, and we make it for the same price.</p>
        <Button href="/your-car" size="lg" variant="secondary" className="mt-6">Make my own car <IconArrow size={18} /></Button>
      </div>
      <div className="flex h-52 justify-center gap-4 overflow-hidden pt-8 sm:h-full sm:min-h-[21rem] sm:items-start sm:gap-5 sm:pt-12" aria-hidden="true">
        <div className="board h-fit w-[8.5rem] -rotate-3 sm:w-[11.5rem]"><OwnPoster car={{ brand: "BMW", model: "M5 Touring", year: "2025", paint: "Blue" }} colour="black" sizeId="40x60" /></div>
        <div className="board mt-8 h-fit w-[8.5rem] rotate-3 sm:mt-12 sm:w-[11.5rem]"><OwnPoster car={{ brand: "Audi", model: "RS 3 Sedan", year: "2024", paint: "Yellow" }} colour="white" sizeId="40x60" /></div>
      </div>
    </section>
  );
}
