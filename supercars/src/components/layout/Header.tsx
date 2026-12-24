"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { IconMenu } from "@/components/ui/icons";
import { CartButton } from "@/components/cart/CartButton";
import { primaryNav } from "@/config/nav";
import { headerCreateMode } from "@/lib/layout-rules";
import { useScrolledPast } from "@/lib/use-scrolled-past";
import { useOverDark } from "@/lib/use-over-dark";
import { useAppPath, useI18n } from "@/i18n/use-i18n";
import { Logo } from "./Logo";
import { LangSwitch } from "./LangSwitch";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/**
 * The site's single navigation: a floating glass bar with five links, the language switch, the cart and ONE "Choose your car" button.
 * On phones the same five links live in a menu, so nothing is offered twice on screen.
 */
export function Header() {
  const pathname = useAppPath();
  const { m } = useI18n();
  const t = m.common.header;
  const [menuFor, setMenuFor] = useState<string | null>(null);
  // The menu is tied to the path it was opened on, so navigating closes it without an effect.
  const menuOpen = menuFor === pathname;
  const mode = headerCreateMode(pathname);
  // On Home and the Shop the page has the button; the header's one fades in once that has scrolled away.
  const heroGone = useScrolledPast(mode === "after-hero" ? "[data-hero-cta]" : null, false, pathname);
  const showCreate = mode === "always" || (mode === "after-hero" && heroGone);
  const overDark = useOverDark(pathname);

  return (
    <header className={`lg-nav lg-nav--floating site-nav ${overDark ? "scope-dark" : ""}`}>
      <div className="flex h-14 items-center gap-0.5 ps-4 pe-2 sm:gap-1 sm:ps-5">
        <Logo />

        <nav aria-label={t.primary} className="ms-5 hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {primaryNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} prefetch={false} aria-current={isActive(pathname, link.href) ? "page" : undefined} className="nav-link">{m.common.nav[link.id]}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <span className="flex-1" />

        <LangSwitch className="shrink-0" />
        <CartButton className="shrink-0" />
        {showCreate && (
          <Button href="/cars" size="sm" aria-label={t.choose} className={`shrink-0 sm:ms-1 ${mode === "after-hero" ? "page-enter" : ""}`}>
            <span className="sm:hidden">{t.chooseShort}</span>
            <span className="max-sm:hidden">{t.choose}</span>
          </Button>
        )}
        <button type="button" onClick={() => setMenuFor(pathname)} className="lg-icon-button shrink-0 lg:hidden" aria-label={t.openMenu} aria-haspopup="dialog">
          <IconMenu />
        </button>
      </div>

      <Drawer open={menuOpen} onClose={() => setMenuFor(null)} title={t.menu}>
        <nav aria-label={t.mobile}>
          <ul className="lg-list">
            {primaryNav.map((link) => (
              <li key={link.href} className="!p-0">
                <Link href={link.href} prefetch={false} onClick={() => setMenuFor(null)} aria-current={isActive(pathname, link.href) ? "page" : undefined} className="flex min-h-12 w-full items-center px-4 text-[1.0625rem] text-fg no-underline aria-[current=page]:font-semibold aria-[current=page]:text-red-text">
                  {m.common.nav[link.id]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Drawer>
    </header>
  );
}
