import Link from "next/link";
import {
  ArrowRight,
  FileText,
  LayoutDashboard,
  PlayCircle,
  Plus,
  Settings,
  Users,
} from "lucide-react";
import { StatusBadge } from "@/components/invoices/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { EffectiveInvoiceStatus } from "@/types";

interface HeroSectionProps {
  onOpenDemo: () => void;
}

const PREVIEW_INVOICES: {
  number: string;
  client: string;
  amount: string;
  status: EffectiveInvoiceStatus;
}[] = [
  {
    number: "FAC-2026-042",
    client: "Ivoire Logistique",
    amount: "850 000 FCFA",
    status: "paid",
  },
  {
    number: "FAC-2026-043",
    client: "Dakar Énergie SA",
    amount: "413 000 FCFA",
    status: "sent",
  },
  {
    number: "FAC-2026-039",
    client: "Douala Tech SARL",
    amount: "232 000 FCFA",
    status: "overdue",
  },
];

export function HeroSection({ onOpenDemo }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-brand-soft via-surface-subtle to-surface px-4 pt-24 pb-14 sm:px-6 sm:pt-32 sm:pb-20"
    >
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-brand-soft/80 blur-3xl"
      />

      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-5 text-center sm:gap-6">
        <Badge variant="brand" dot={false} className="px-3 py-1 text-xs">
          Facturation zone FCFA · TVA 18% automatique
        </Badge>

        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
          Fini les factures bricolées sur Word et Excel.
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-lg">
          Créez des factures professionnelles en FCFA avec TVA à 18% calculée
          automatiquement, suivez vos paiements et gérez vos clients depuis une
          seule interface.
        </p>

        {/* Dual CTAs */}
        <div className="flex w-full flex-col items-stretch justify-center gap-3 pt-1 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
          <Link href="/signup" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              className="w-full rounded-full px-7 sm:w-auto"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Commencer gratuitement
            </Button>
          </Link>

          <Button
            variant="secondary"
            size="lg"
            onClick={onOpenDemo}
            className="w-full rounded-full px-7 sm:w-auto"
            leftIcon={
              <PlayCircle className="h-4 w-4 text-brand" aria-hidden="true" />
            }
          >
            Voir la démo
          </Button>
        </div>

        {/* Elevated SaaS Dashboard Mockup */}
        <div className="relative mt-6 w-full max-w-4xl sm:mt-10">
          <div className="overflow-hidden rounded-xl border border-line bg-surface text-left shadow-xl">
            {/* Window Topbar */}
            <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-muted px-4 py-3 sm:px-6">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden="true" />
                <span className="ml-2 text-xs font-medium text-ink-muted">
                  izi-facture-six.vercel.app
                </span>
              </div>
              <Badge variant="paid">TVA 18% active</Badge>
            </div>

            {/* Mockup Body */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Sidebar (Desktop) */}
              <aside className="hidden flex-col justify-between border-r border-line bg-surface-subtle p-4 md:col-span-3 md:flex">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 rounded-md border border-brand-border/60 bg-brand-soft px-3 py-2 text-xs font-medium text-brand-hover">
                    <LayoutDashboard className="h-4 w-4 text-brand" aria-hidden="true" />
                    <span>Tableau de bord</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-ink-muted">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Factures</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-ink-muted">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span>Clients</span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium text-ink-muted">
                    <Settings className="h-4 w-4" aria-hidden="true" />
                    <span>Paramètres</span>
                  </div>
                </div>

                <div className="rounded-lg border border-line bg-surface p-3">
                  <p className="text-[11px] text-ink-muted">Entreprise</p>
                  <p className="truncate text-xs font-semibold text-ink">
                    Teranga Digital SARL
                  </p>
                </div>
              </aside>

              {/* Main Preview Area */}
              <div className="space-y-4 bg-surface p-4 sm:p-6 md:col-span-9">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink sm:text-base">
                      Bonjour, Awa
                    </p>
                    <p className="text-xs text-ink-muted">
                      Voici l&apos;état de votre facturation ce mois-ci.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={onOpenDemo}
                    className="rounded-full"
                    leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Nouvelle facture
                  </Button>
                </div>

                {/* 3 KPI Preview Cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-line bg-surface-subtle p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                      Encaissé ce mois
                    </p>
                    <p className="mt-1 text-base font-semibold text-ink tabular-nums sm:text-lg">
                      2 480 000 FCFA
                    </p>
                    <p className="mt-1 text-xs font-medium text-status-paidText">
                      +18% vs mois dernier
                    </p>
                  </div>

                  <div className="rounded-lg border border-line bg-surface-subtle p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                      En attente
                    </p>
                    <p className="mt-1 text-base font-semibold text-ink tabular-nums sm:text-lg">
                      645 000 FCFA
                    </p>
                    <p className="mt-1 text-xs font-medium text-status-sentText">
                      3 factures envoyées
                    </p>
                  </div>

                  <div className="rounded-lg border border-line bg-surface-subtle p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                      TVA collectée (18%)
                    </p>
                    <p className="mt-1 text-base font-semibold text-ink tabular-nums sm:text-lg">
                      446 400 FCFA
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Prête pour déclaration
                    </p>
                  </div>
                </div>

                {/* Recent Invoices Preview List */}
                <div className="overflow-hidden rounded-lg border border-line">
                  <div className="flex items-center justify-between border-b border-line bg-surface-muted px-4 py-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Dernières factures
                    </span>
                    <span className="text-xs font-medium text-brand">
                      Tout voir
                    </span>
                  </div>
                  <div className="divide-y divide-line">
                    {PREVIEW_INVOICES.map((inv) => (
                      <div
                        key={inv.number}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs sm:text-sm"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-medium text-ink-muted tabular-nums">
                            {inv.number}
                          </span>
                          <span className="truncate font-medium text-ink">
                            {inv.client}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-semibold text-ink tabular-nums">
                            {inv.amount}
                          </span>
                          <StatusBadge status={inv.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
