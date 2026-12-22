"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  FileText,
  FileWarning,
  Percent,
  Receipt,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { computeTotals } from "@/lib/invoice";
import { formatAmount, formatFCFA } from "@/lib/money";

const METRICS = [
  { value: "12 400+", label: "Factures générées en FCFA" },
  { value: "18%", label: "TVA calculée sans erreur" },
  { value: "2,4 Mds", label: "FCFA suivis chaque mois" },
  { value: "2 min", label: "Pour envoyer votre facture" },
] as const;

const PROBLEMS = [
  {
    icon: FileWarning,
    title: "Factures non professionnelles",
    description:
      "Des tableaux Word qui se décalent à l'export PDF, sans numérotation claire ni mentions légales, qui freinent votre crédibilité face aux grands comptes.",
  },
  {
    icon: Calculator,
    title: "Calculs manuels de TVA",
    description:
      "Une formule Excel cassée sur la TVA à 18% suffit pour fausser un devis, bloquer un règlement ou créer un écart comptable en fin de mois.",
  },
  {
    icon: Clock,
    title: "Suivi des paiements impossible",
    description:
      "Entre les factures envoyées par WhatsApp et par e-mail, impossible de savoir qui a payé, qui est en retard et combien doit rentrer cette semaine.",
  },
] as const;

const STEPS = [
  {
    step: "1",
    title: "Inscris-toi",
    description:
      "Crée ton espace gratuitement en 30 secondes avec le nom de ton entreprise, ton logo et ta devise en FCFA.",
  },
  {
    step: "2",
    title: "Crée ta première facture",
    description:
      "Sélectionne ton client, ajoute tes prestations ou produits : la TVA à 18% et le total TTC se calculent tout seuls.",
  },
  {
    step: "3",
    title: "Envoie et suis les paiements",
    description:
      "Télécharge ton PDF A4 propre en un clic, partage-le à ton client et suis chaque encaissement depuis ton tableau de bord.",
  },
] as const;

const TESTIMONIALS = [
  {
    quote:
      "« Avant IZIFacture, je passais mon dimanche soir à corriger des factures sur Word. Aujourd'hui j'envoie un PDF propre avec la TVA à 18% en deux minutes depuis Dakar. »",
    initials: "AN",
    name: "Awa Ndiaye",
    company: "Teranga Studio • Dakar, Sénégal",
  },
  {
    quote:
      "« Nos clients grands comptes à Abidjan apprécient la clarté de nos factures. Voir en un coup d'œil qui n'a pas encore réglé a changé notre trésorerie. »",
    initials: "KY",
    name: "Kouadio Yao",
    company: "Ivoire Logistique • Abidjan, Côte d'Ivoire",
  },
  {
    quote:
      "« Simple, rapide et pensé pour nos montants en FCFA. Même mon associé qui détestait la paperasse génère ses factures tout seul entre deux rendez-vous. »",
    initials: "SM",
    name: "Samuel Mbarga",
    company: "Douala Web & Conseil • Cameroun",
  },
] as const;

export function LandingSections() {
  const [htRaw, setHtRaw] = React.useState("250000");

  const tvaCalc = React.useMemo(() => {
    const ht = Math.max(0, Math.round(Number.parseFloat(htRaw) || 0));
    return computeTotals({
      items: [{ quantity: 1, unitPrice: ht }],
      vatRate: 18,
    });
  }, [htRaw]);

  return (
    <>
      {/* Trust & Key Metrics Strip */}
      <section className="border-y border-line bg-surface px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-7">
          <div className="reveal flex flex-col items-center gap-4 text-center">
            <Badge variant="neutral" dot={false} className="px-3.5 py-1">
              Adopté par +450 entreprises en zone FCFA
            </Badge>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-ink-muted sm:gap-x-8">
              <span>Teranga Studio</span>
              <span>Ivoire Logistique</span>
              <span>Dakar Énergie</span>
              <span>Douala Tech</span>
              <span>Abidjan Conseil</span>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-5 border-t border-line-subtle pt-6 text-center md:grid-cols-4 md:gap-8">
            {METRICS.map((item, idx) => (
              <div
                key={item.label}
                className="reveal flex flex-col gap-1"
                style={{ transitionDelay: `${idx * 70}ms` }}
              >
                <span className="text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-3xl">
                  {item.value}
                </span>
                <span className="text-xs text-ink-muted sm:text-sm">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Problèmes */}
      <section id="problemes" className="bg-surface px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto flex max-w-5xl flex-col gap-10 sm:gap-12">
          <div className="reveal mx-auto flex max-w-2xl flex-col gap-3 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
              Pourquoi la facturation vous fait perdre du temps et de l&apos;argent.
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Les entrepreneurs perdent encore des heures sur des fichiers
              bricolés qui freinent leur crédibilité et leur trésorerie.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
            {PROBLEMS.map((problem, idx) => {
              const Icon = problem.icon;
              return (
                <article
                  key={problem.title}
                  style={{ transitionDelay: `${idx * 80}ms` }}
                  className="reveal flex h-full flex-col gap-4 rounded-xl border border-line bg-surface-subtle p-6 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-status-overdueBorder bg-status-overdueBg text-status-overdueText">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold text-ink sm:text-lg">
                      {problem.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {problem.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section Fonctionnalités */}
      <section
        id="fonctionnalites"
        className="bg-surface-muted px-4 py-16 sm:px-6 sm:py-24"
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-10 sm:gap-12">
          <div className="reveal mx-auto flex max-w-2xl flex-col gap-3 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
              Tout ce qu&apos;il faut pour facturer vite et encaisser à temps.
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Conçu autour des réalités des PME, agences et freelances en zone
              FCFA.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Feature 1 */}
            <article className="reveal flex h-full flex-col justify-between gap-6 rounded-xl border border-line bg-surface p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-7">
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <Zap className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-ink">
                  1. Factures professionnelles en 2 clics
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Choisissez votre client, ajoutez vos lignes et exportez un PDF
                  A4 impeccable avec votre logo, numérotation séquentielle et
                  moyens de paiement (Wave, Orange Money, virement).
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-subtle p-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText
                    className="h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-medium text-ink tabular-nums sm:text-sm">
                    FAC-2026-044.pdf
                  </span>
                </div>
                <Badge variant="brand" dot={false}>
                  PDF A4 prêt
                </Badge>
              </div>
            </article>

            {/* Feature 2: Interactive TVA 18% Calculator */}
            <article
              style={{ transitionDelay: "70ms" }}
              className="reveal flex h-full flex-col justify-between gap-6 rounded-xl border border-line bg-surface p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-7"
            >
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <Percent className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-ink">
                  2. TVA 18% calculée automatiquement
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Saisissez vos montants hors taxes en FCFA : IZIFacture calcule
                  la TVA à 18% et le total TTC à la volée, arrondis à
                  l&apos;entier sans erreur.
                </p>
              </div>

              <div className="space-y-2.5 rounded-lg border border-line bg-surface-subtle p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="landing-tva-ht"
                    className="text-xs font-medium text-ink-label"
                  >
                    Montant HT (FCFA)
                  </label>
                  <div className="w-36 shrink-0">
                    <Input
                      id="landing-tva-ht"
                      name="amountHt"
                      type="number"
                      min="0"
                      step="5000"
                      value={htRaw}
                      onChange={(e) => setHtRaw(e.target.value)}
                      className="h-9 text-right text-sm font-medium tabular-nums"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-2 text-xs">
                  <span className="text-ink-muted">TVA (18%)</span>
                  <span className="font-medium text-ink tabular-nums">
                    {formatAmount(tvaCalc.taxAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span className="text-ink">Total TTC</span>
                  <span className="text-brand tabular-nums">
                    {formatFCFA(tvaCalc.total)}
                  </span>
                </div>
              </div>
            </article>

            {/* Feature 3 */}
            <article
              style={{ transitionDelay: "140ms" }}
              className="reveal flex h-full flex-col justify-between gap-6 rounded-xl border border-line bg-surface p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-7"
            >
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <TrendingUp className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-ink">
                  3. Suivi des paiements en temps réel
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Visualisez instantanément les factures payées, envoyées ou en
                  retard, et relancez vos clients avant que votre trésorerie ne
                  souffre.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-subtle p-3.5">
                <Badge variant="paid">14 Payées</Badge>
                <Badge variant="sent">3 Envoyées</Badge>
                <Badge variant="overdue">1 En retard</Badge>
              </div>
            </article>

            {/* Feature 4 */}
            <article
              style={{ transitionDelay: "210ms" }}
              className="reveal flex h-full flex-col justify-between gap-6 rounded-xl border border-line bg-surface p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-7"
            >
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-ink">
                  4. Gestion de clients intégrée
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Retrouvez l&apos;historique complet de chaque client, son NINEA
                  ou RCCM, ses contacts et son solde dû en un seul endroit.
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-subtle p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">
                    IL
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">
                      Ivoire Logistique
                    </p>
                    <p className="truncate text-[11px] text-ink-muted">
                      Abidjan · 6 factures
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-ink tabular-nums sm:text-sm">
                  1 950 000 FCFA
                </span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section Comment ça marche */}
      <section
        id="comment-ca-marche"
        className="bg-surface px-4 py-16 sm:px-6 sm:py-24"
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-10 sm:gap-12">
          <div className="reveal mx-auto flex max-w-2xl flex-col gap-3 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
              Opérationnel en moins de 3 minutes.
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Aucune formation comptable requise. Passez de l&apos;inscription à
              votre première facture envoyée en trois étapes.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((item, idx) => (
              <div
                key={item.step}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className="reveal flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 shadow-card"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-bold text-white tabular-nums">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Témoignages */}
      <section
        id="temoignages"
        className="bg-surface-muted px-4 py-16 sm:px-6 sm:py-24"
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-10 sm:gap-12">
          <div className="reveal mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
              Adopté par des entrepreneurs exigeants à Dakar, Abidjan et Douala.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item, idx) => (
              <article
                key={item.name}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className="reveal flex h-full flex-col justify-between gap-6 rounded-xl border border-line bg-surface p-6 shadow-card"
              >
                <p className="text-sm leading-relaxed text-ink-label">
                  {item.quote}
                </p>
                <div className="flex items-center gap-3 border-t border-line-subtle pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-hover">
                    {item.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {item.name}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {item.company}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section Tarification */}
      <section id="tarifs" className="bg-surface px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto flex max-w-5xl flex-col gap-10 sm:gap-12">
          <div className="reveal mx-auto flex max-w-2xl flex-col gap-3 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
              Des tarifs transparents, pensés pour votre croissance.
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Commencez gratuitement sans carte bancaire. Passez au niveau
              supérieur quand votre activité accélère.
            </p>
          </div>

          <div className="mx-auto grid w-full max-w-lg grid-cols-1 items-stretch gap-6 lg:max-w-none lg:grid-cols-3">
            {/* Plan Gratuit */}
            <article className="reveal flex h-full flex-col justify-between gap-8 rounded-xl border border-line bg-surface p-6 shadow-card sm:p-8">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-ink">Plan Gratuit</h3>
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="whitespace-nowrap text-2xl font-bold text-ink tabular-nums xl:text-3xl">
                    0 FCFA
                  </span>
                  <span className="whitespace-nowrap text-xs text-ink-muted">
                    / mois
                  </span>
                </div>
                <p className="text-sm text-ink-muted">
                  Idéal pour démarrer et envoyer vos premières factures.
                </p>
                <ul className="space-y-3 border-t border-line-subtle pt-4 text-sm text-ink">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-status-paidText"
                      aria-hidden="true"
                    />
                    <span>5 factures / mois</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-status-paidText"
                      aria-hidden="true"
                    />
                    <span>1 utilisateur</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-status-paidText"
                      aria-hidden="true"
                    />
                    <span>TVA 18% automatique</span>
                  </li>
                </ul>
              </div>
              <Link href="/signup" className="block">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full rounded-full"
                >
                  Démarrer gratuitement
                </Button>
              </Link>
            </article>

            {/* Plan Pro */}
            <article
              style={{ transitionDelay: "80ms" }}
              className="reveal relative flex h-full flex-col justify-between gap-8 rounded-xl border-2 border-brand bg-surface p-6 shadow-xl sm:p-8"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center rounded-full bg-brand px-3.5 py-1 text-xs font-semibold text-white shadow-sm whitespace-nowrap">
                  Le plus populaire
                </span>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-ink">Plan Pro</h3>
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="whitespace-nowrap text-2xl font-bold text-brand tabular-nums xl:text-3xl">
                    5 000 FCFA
                  </span>
                  <span className="whitespace-nowrap text-xs text-ink-muted">
                    / mois
                  </span>
                </div>
                <p className="text-sm text-ink-muted">
                  Pour les entrepreneurs et freelances qui facturent chaque
                  semaine.
                </p>
                <ul className="space-y-3 border-t border-line-subtle pt-4 text-sm text-ink">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>Factures illimitées</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>TVA 18% &amp; export PDF A4</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>Suivi des paiements &amp; retards</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>Logo personnalisé sur vos PDF</span>
                  </li>
                </ul>
              </div>
              <Link href="/signup" className="block">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full rounded-full"
                >
                  Choisir le Plan Pro
                </Button>
              </Link>
            </article>

            {/* Plan Business */}
            <article
              style={{ transitionDelay: "160ms" }}
              className="reveal flex h-full flex-col justify-between gap-8 rounded-xl border border-line bg-surface p-6 shadow-card sm:p-8"
            >
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-ink">Plan Business</h3>
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="whitespace-nowrap text-2xl font-bold text-ink tabular-nums xl:text-3xl">
                    15 000 FCFA
                  </span>
                  <span className="whitespace-nowrap text-xs text-ink-muted">
                    / mois
                  </span>
                </div>
                <p className="text-sm text-ink-muted">
                  Pour les PME et équipes qui collaborent sur la facturation.
                </p>
                <ul className="space-y-3 border-t border-line-subtle pt-4 text-sm text-ink">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-status-paidText"
                      aria-hidden="true"
                    />
                    <span>Multi-utilisateurs (jusqu&apos;à 5)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-status-paidText"
                      aria-hidden="true"
                    />
                    <span>Tout le Plan Pro inclus</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-status-paidText"
                      aria-hidden="true"
                    />
                    <span>Exports comptables mensuels</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-status-paidText"
                      aria-hidden="true"
                    />
                    <span>Support prioritaire WhatsApp</span>
                  </li>
                </ul>
              </div>
              <Link href="/signup" className="block">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full rounded-full"
                >
                  Choisir Business
                </Button>
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-gradient-to-b from-surface to-brand-soft px-4 py-16 sm:px-6 sm:py-24">
        <div className="reveal mx-auto flex max-w-4xl flex-col items-center gap-5 rounded-xl border border-line bg-surface p-7 text-center shadow-lg sm:p-14">
          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
            Rejoins les entrepreneurs qui facturent comme des pros
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Créez votre compte en 30 secondes et envoyez votre première facture
            en FCFA dès aujourd&apos;hui.
          </p>
          <Link href="/signup" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              className="w-full rounded-full px-8 sm:w-auto"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Commencer gratuitement
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink px-4 py-12 text-surface sm:px-6 sm:py-14">
        <div className="mx-auto flex max-w-5xl flex-col gap-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <a href="#hero" className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white">
                  <Receipt className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-base font-semibold tracking-tight text-surface">
                  IZIFacture
                </span>
              </a>
              <p className="max-w-xs text-xs text-ink-subtle">
                La facturation simple et moderne en FCFA pour les entrepreneurs
                africains.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-subtle sm:text-sm">
              <a href="#problemes" className="hover:text-surface transition-colors">
                Problèmes
              </a>
              <a
                href="#fonctionnalites"
                className="hover:text-surface transition-colors"
              >
                Fonctionnalités
              </a>
              <a
                href="#comment-ca-marche"
                className="hover:text-surface transition-colors"
              >
                Comment ça marche
              </a>
              <a href="#tarifs" className="hover:text-surface transition-colors">
                Tarifs
              </a>
              <Link href="/login" className="hover:text-surface transition-colors">
                Connexion
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-label/40 pt-6 text-xs text-ink-subtle sm:flex-row">
            <span>© 2026 IZIFacture. Tous droits réservés.</span>
            <span className="font-medium text-surface">
              Fait avec fierté en Afrique
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
