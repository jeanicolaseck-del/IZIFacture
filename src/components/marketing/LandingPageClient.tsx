"use client";

import * as React from "react";
import Link from "next/link";
import { HeroSection } from "@/components/marketing/HeroSection";
import { LandingNavbar } from "@/components/marketing/LandingNavbar";
import { LandingSections } from "@/components/marketing/LandingSections";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export function LandingPageClient() {
  const [demoOpen, setDemoOpen] = React.useState(false);

  React.useEffect(() => {
    const revealEls = Array.from(document.querySelectorAll(".reveal"));
    if (revealEls.length === 0) return;

    if (typeof IntersectionObserver === "undefined") {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 }
    );

    for (const el of revealEls) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-surface text-ink">
      <LandingNavbar />

      <main>
        <HeroSection onOpenDemo={() => setDemoOpen(true)} />
        <LandingSections />
      </main>

      {/* Interactive Demo Modal */}
      <Modal
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        title="Aperçu d'une facture IZIFacture"
        description="Calcul automatique de la TVA 18% en FCFA"
        maxWidthClassName="max-w-lg"
      >
        <div className="space-y-5">
          <div className="space-y-3 rounded-lg border border-line bg-surface-subtle p-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-ink-muted tabular-nums">
                FAC-2026-045
              </span>
              <Badge variant="paid">Prête à envoyer</Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">Client :</span>
              <span className="font-medium text-ink">Dakar Énergie SA</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">Prestation :</span>
              <span className="font-medium text-ink text-right">
                Audit &amp; Développement Web
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2.5">
              <span className="text-ink-muted">Sous-total HT</span>
              <span className="font-medium text-ink tabular-nums">500 000</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">TVA (18%)</span>
              <span className="font-medium text-ink tabular-nums">90 000</span>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2.5">
              <span className="font-semibold text-ink">Total TTC</span>
              <span className="text-base font-bold text-brand tabular-nums">
                590 000 FCFA
              </span>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setDemoOpen(false)}
              className="rounded-full"
            >
              Fermer
            </Button>
            <Link href="/signup" onClick={() => setDemoOpen(false)}>
              <Button
                variant="primary"
                size="md"
                className="w-full rounded-full sm:w-auto"
              >
                Créer la mienne
              </Button>
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}
