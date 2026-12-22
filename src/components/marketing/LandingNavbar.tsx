"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Receipt, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

const NAV_LINKS = [
  { href: "#problemes", label: "Problèmes" },
  { href: "#fonctionnalites", label: "Fonctionnalités" },
  { href: "#comment-ca-marche", label: "Comment ça marche" },
  { href: "#tarifs", label: "Tarifs" },
] as const;

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="fixed top-3 left-0 right-0 z-50 px-3 sm:top-4 sm:px-6 pointer-events-none">
      <nav
        aria-label="Navigation principale"
        className="pointer-events-auto mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full border border-line bg-surface/95 px-3 py-2 shadow-sm backdrop-blur-md sm:px-4"
      >
        {/* Brand Logo */}
        <a
          href="#hero"
          className="flex shrink-0 items-center gap-2 pl-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-sm">
            <Receipt className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-base font-semibold tracking-tight text-ink">
              IZIFacture
            </span>
            <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-hover">
              FCFA
            </span>
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden items-center gap-5 lg:flex xl:gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm font-medium text-ink-muted transition-colors duration-150 hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Actions + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/login"
            className="hidden whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-ink-label transition-colors hover:bg-surface-muted hover:text-ink sm:inline-flex"
          >
            Connexion
          </Link>

          <Link href="/signup" className="hidden shrink-0 sm:inline-flex">
            <Button
              variant="primary"
              size="sm"
              className="whitespace-nowrap rounded-full px-4"
            >
              Commencer gratuitement
            </Button>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOpen}
            className="group inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface-subtle text-ink transition-all duration-200 hover:bg-surface-muted active:scale-95 lg:hidden"
          >
            {mobileOpen ? (
              <X
                className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90"
                aria-hidden="true"
              />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen ? (
        <div className="pointer-events-auto mx-auto mt-2 flex max-w-5xl flex-col gap-1.5 rounded-xl border border-line bg-surface p-4 shadow-xl lg:hidden">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-ink-label transition-colors hover:bg-surface-muted hover:text-ink"
            >
              {item.label}
            </a>
          ))}
          <div className="mt-2 grid grid-cols-1 gap-2 border-t border-line-subtle pt-3 sm:grid-cols-2">
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="secondary" size="md" className="w-full rounded-full">
                Se connecter
              </Button>
            </Link>
            <Link href="/signup" onClick={() => setMobileOpen(false)}>
              <Button variant="primary" size="md" className="w-full rounded-full">
                Commencer gratuitement
              </Button>
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
