"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/use-i18n";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Logo({ className = "" }: { className?: string }) {
  const { m } = useI18n();
  return (
    <Link href="/" className={`inline-flex min-h-11 shrink-0 items-center rounded-lg text-fg no-underline ${className}`} aria-label={m.common.header.home}>
      {/* Below 390px the bar has no room for readable words next to the switch, cart, button and menu; the car stays. */}
      <BrandLogo className="h-9 w-auto max-[389px]:hidden sm:h-10" />
      <BrandLogo carOnly className="hidden h-[0.95rem] w-auto max-[389px]:block" />
    </Link>
  );
}
