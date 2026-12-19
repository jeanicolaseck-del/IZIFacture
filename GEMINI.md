# GEMINI.md — Contexte & Guide d'architecture IZIFacture

> Guide de référence du projet **IZIFacture**. Ce fichier complète la règle UI active [`.agents/rules/izifacture-ui-design.md`](./.agents/rules/izifacture-ui-design.md).

---

## 1. Ce que fait l'application

**IZIFacture** est un SaaS de facturation conçu pour les entrepreneurs et PME d'Afrique francophone (**zone FCFA**, TVA par défaut à **18 %**, moyens de paiement locaux Wave, Orange Money, MTN MoMo, virement bancaire et espèces).

Elle permet de :
- Piloter l'activité financière depuis un **tableau de bord** (nombre de factures, montant facturé, payé, en attente et retards par période calendaire).
- **Créer, modifier, finaliser, dupliquer/imprimer et exporter en PDF A4** des factures en entiers FCFA (sans centimes), avec calcul automatique des lignes, remises et TVA.
- **Suivre les statuts** des factures (*Brouillon*, *Envoyée*, *Payée*, *En retard* dérivé automatiquement à partir de la date d'échéance, *Annulée*).
- **Gérer le répertoire clients** (CRUD complet, recherche, pagination et contrôle des suppressions si des factures émises existent).
- **Configurer l'entreprise et la facturation** (coordonnées, NINEA/RCCM, logo, taux de TVA, préfixe séquentiel, délai par défaut, mentions et moyens de paiement).

> **État actuel (Phases 1 & 2 terminées)** : toute l'interface, la logique financière, la génération PDF et les mutations fonctionnent avec un store mémoire serveur (`globalThis.__izifactureMockStore`). Les Phases 3 à 6 (Supabase Postgres/RLS/RPC, Auth, Landing page, E2E/Vercel) restent à implémenter.

---

## 2. Fonctions implémentées

### Pages & Routes (`src/app/`)
- `/` ([`page.tsx`](src/app/page.tsx)) : redirige vers `/dashboard` (en Phase 5, deviendra la landing page `(marketing)`).
- `/dashboard` ([`(app)/dashboard/page.tsx`](src/app/(app)/dashboard/page.tsx), [`DashboardClient.tsx`](src/components/dashboard/DashboardClient.tsx)) :
  - Sélecteur de période calendaire (`Toutes`, `Ce mois`, `Ce trimestre`, `Cette année`).
  - 4 cartes KPI (`Nombre de factures` avec ventilation *payées / en cours / brouillon*, `Montant facturé`, `Montant payé` avec taux d'encaissement, `Montant en attente` avec alerte rouge des retards).
  - Tableau pleine largeur des 8 dernières factures (bascule en cartes empilées `< md`).
  - Bloc *Factures en retard* (toutes périodes) + bloc *Moyens d'encaissement* actifs.
- `/factures` ([`(app)/factures/page.tsx`](src/app/(app)/factures/page.tsx), [`InvoicesListClient.tsx`](src/components/invoices/InvoicesListClient.tsx)) :
  - Onglets de statut avec compteurs (*Toutes*, *Brouillon*, *Envoyée*, *Payée*, *En retard*).
  - Recherche instantanée par nom de client ou numéro (reliée aussi à la recherche rapide de la `Topbar` via `?q=`), tri par date ou montant, clic sur ligne vers le détail.
- `/factures/nouvelle` & `/factures/[id]/modifier` ([`InvoiceForm.tsx`](src/components/invoices/InvoiceForm.tsx), [`InvoicePreview.tsx`](src/components/invoices/InvoicePreview.tsx)) :
  - Éditeur scindé (formulaire à gauche, aperçu live sur fond gris à droite sur desktop ; onglets `Formulaire / Aperçu` sur mobile).
  - Sélection client, mode (`Standard / Échéancier / Récurrente`), dates + raccourcis *Définir un délai* (`À réception`, `15`, `30`, `45 jours`).
  - Éditeur de lignes dynamique (description, quantité décimale autorisée ex. `1,5`, prix unitaire entier FCFA, total de ligne auto, ajout/suppression de ligne).
  - Remise optionnelle (montant FCFA ou `%`), option *Exonéré de TVA*, notes.
  - Actions : **Sauvegarder comme brouillon** et **Créer une facture** (ouvre une modale de confirmation proposant **Télécharger le PDF et enregistrer**, **Enregistrer seul** ou **Annuler**, puis redirige vers `/factures`).
- `/factures/[id]` ([`(app)/factures/[id]/page.tsx`](src/app/(app)/factures/[id]/page.tsx), [`InvoiceDetailClient.tsx`](src/components/invoices/InvoiceDetailClient.tsx)) :
  - Aperçu complet, récapitulatif et historique (`Créée`, `Émission`, `Échéance`, `Envoyée`, `Payée`).
  - Actions : menu **Changer le statut**, **Modifier**, **PDF**, **Imprimer**, **Marquer comme payée**, **Supprimer** (avec `ConfirmDialog`), et `notFound()` si ID inconnu.
- `/factures/[id]/imprimer` ([`PrintableInvoiceClient.tsx`](src/components/invoices/PrintableInvoiceClient.tsx)) : page A4 dédiée avec règles `@media print` (`print:hidden` sur navigation/barre d'outils).
- `/factures/[id]/pdf` ([`pdf/route.ts`](src/app/(app)/factures/[id]/pdf/route.ts), [`InvoicePdfDocument.tsx`](src/lib/pdf/InvoicePdfDocument.tsx)) : génération serveur d'un PDF A4 via `@react-pdf/renderer` (`attachment` par défaut, `?inline=1` possible).
- `/clients` ([`(app)/clients/page.tsx`](src/app/(app)/clients/page.tsx), [`ClientsListClient.tsx`](src/components/clients/ClientsListClient.tsx), [`ClientFormModal.tsx`](src/components/clients/ClientFormModal.tsx)) :
  - 18 clients fictifs d'Afrique de l'Ouest, recherche, pagination **Précédent / Suivant** (`8` par page).
  - Ajout / modification en modale (ouvert directement depuis le bouton **Nouveau client** de la sidebar via `/clients?nouveau=1`).
  - Suppression confirmée bloquée si le client possède des factures émises ou payées.
- `/parametres` ([`(app)/parametres/page.tsx`](src/app/(app)/parametres/page.tsx), [`SettingsClient.tsx`](src/components/settings/SettingsClient.tsx)) :
  - Formulaire à 2 onglets (*Entreprise* & *Facturation*) : coordonnées, NINEA/RCCM, import/aperçu local du logo (≤ 2 Mo), TVA %, préfixe séquentiel, délai par défaut, mentions et sélection des moyens de paiement.

### Logique métier, Store & Server Actions
- `src/lib/money.ts` : `formatFCFA()`, `formatFCFAPlain()`, `computeLineTotal()`.
- `src/lib/dates.ts` : `parseISODate()`, `formatDateFR()` (`jj/mm/aaaa`), `toISODate()`, `getTodayISO()`, `addPaymentTermDays()`, `getDaysOverdue()`, `PAYMENT_TERM_PRESETS`.
- `src/lib/invoice.ts` : `computeTotals()`, `getEffectiveStatus()`, `STATUS_LABELS`.
- `src/lib/data/mock.ts` & `src/lib/data/mock-store.ts` : jeu de données initial (1 entreprise, 18 clients, 12 factures) + CRUD complet en mémoire (`getStoreCompany`, `updateStoreCompany`, `listClients`, `getClientById`, `upsertClient`, `deleteClientById`, `listInvoices`, `getInvoiceById`, `saveInvoice`, `setInvoiceStatus`, `deleteInvoiceById`) avec attribution séquentielle `FAC-YYYY-XXXX`.
- Server Actions (`revalidatePath` sur `/dashboard`, `/factures`, `/clients`, `/parametres`) :
  - `src/app/(app)/factures/actions.ts` : `saveInvoiceAction`, `setInvoiceStatusAction`, `deleteInvoiceAction`.
  - `src/app/(app)/clients/actions.ts` : `upsertClientAction`, `deleteClientAction`.
  - `src/app/(app)/parametres/actions.ts` : `updateCompanyAction`.

---

## 3. Structure des fichiers

```text
IZIFacture/
├── .agents/rules/izifacture-ui-design.md   # Règle Antigravity always_on (UI, animations, responsive)
├── GEMINI.md                               # Ce guide de référence
├── next.config.mjs                         # distDir séparés (.next-dev / .next) + serverComponentsExternalPackages
├── tailwind.config.ts                      # Tokens sémantiques (brand, surface, line, ink, status)
├── vitest.config.ts                        # Config tests unitaires (tests/unit/**/*.test.ts)
├── src/
│   ├── app/
│   │   ├── globals.css                     # Styles globaux + règles @page/@media print A4
│   │   ├── layout.tsx                      # RootLayout (lang="fr", police Inter)
│   │   ├── page.tsx                        # Redirection temporaire vers /dashboard
│   │   ├── not-found.tsx                   # Page 404
│   │   └── (app)/
│   │       ├── layout.tsx                  # ToastProvider + AppShell
│   │       ├── loading.tsx / error.tsx     # États globaux de chargement et d'erreur
│   │       ├── dashboard/page.tsx
│   │       ├── factures/
│   │       │   ├── actions.ts
│   │       │   ├── page.tsx
│   │       │   ├── nouvelle/page.tsx
│   │       │   └── [id]/
│   │       │       ├── page.tsx
│   │       │       ├── modifier/page.tsx
│   │       │       ├── imprimer/page.tsx
│   │       │       └── pdf/route.ts
│   │       ├── clients/
│   │       │   ├── actions.ts
│   │       │   └── page.tsx
│   │       └── parametres/
│   │           ├── actions.ts
│   │           └── page.tsx
│   ├── components/
│   │   ├── ui/                             # Badge, Button, Card, ConfirmDialog, EmptyState, Input,
│   │   │                                   # Modal, SegmentedControl, Select, Skeleton, Table, Toast
│   │   ├── layout/                         # AppShell, Sidebar, MobileNav, Topbar, nav-items.ts
│   │   ├── dashboard/                      # DashboardClient, StatCard, RecentInvoices, OverdueInvoices
│   │   ├── invoices/                       # InvoiceForm, InvoicePreview, InvoicesListClient,
│   │   │                                   # InvoiceDetailClient, PrintableInvoiceClient, StatusBadge
│   │   ├── clients/                        # ClientsListClient, ClientFormModal
│   │   └── settings/                       # SettingsClient
│   ├── lib/
│   │   ├── utils.ts                        # cn()
│   │   ├── money.ts                        # Formatage & arrondis FCFA
│   │   ├── dates.ts                        # Dates jj/mm/aaaa & échéances
│   │   ├── invoice.ts                      # Totaux & statut effectif
│   │   ├── data/                           # mock.ts, mock-store.ts
│   │   └── pdf/                            # InvoicePdfDocument.tsx
│   └── types/index.ts                      # Types domaine (Company, Client, Invoice, Payment, etc.)
└── tests/unit/                             # dates.test.ts, invoice.test.ts, money.test.ts
```

---

## 4. Technologies utilisées

- **Framework** : Next.js `14.2.35` (App Router, Server Components, Server Actions, Route Handlers), React `^18`, TypeScript `^5` (`strict: true`).
- **UI & Styles** : Tailwind CSS `^3.4.1`, `lucide-react` `^1.91.0`, `clsx` `^2.1.1`, `tailwind-merge` `^3.7.3`, police `Inter` via `next/font/google`.
- **Dates & PDF** : `date-fns` `^4.4.0` (locale `fr`), `@react-pdf/renderer` `^4.9.2`.
- **Qualité & Tests** : `vitest` `^3.2.7`, `eslint` (`eslint-config-next` `14.2.35`), `prettier` `^3.10.3`.
- **Environnement** : `"engines": { "node": "20.x" }` (machine locale sous Node 26 ; compatible Vercel Node 20 LTS).

---

## 5. Décisions de design

- **Langage visuel** : esthétique SaaS épurée blanche et gris clair (`#FFFFFF` sur `#F5F5F6`), bordures nettes `1px` `#E5E7EB`, accent orange `#F07B1D` (`brand`) réservé aux CTA primaires, liens d'action et états actifs.
- **Zéro couleur en dur dans les pages/composants** : tous les styles passent par les tokens sémantiques de `tailwind.config.ts` (`brand`, `surface`, `line`, `ink`, `status-*`). Exception maîtrisée : les styles internes `@react-pdf/renderer` (`InvoicePdfDocument.tsx`) et `globals.css` qui n'utilisent pas les classes Tailwind.
- **Micro-interactions & accessibilité** :
  - `<Button>` : élévation au survol (`-translate-y-0.5`), reflet lumineux sur `primary`, compression tactile (`active:scale-[0.97]`), support `isLoading` et `motion-reduce:`.
  - `<SegmentedControl>` : pastille blanche glissante synchronisée via `ResizeObserver`.
  - Boutons fermeture `×` avec rotation `90°`, liens d'action avec translation d'icône.
- **Responsive (`375px`, `768px`, `1440px`)** :
  - Zéro débordement horizontal (`scrollWidth <= innerWidth`).
  - Tableaux affichés dès `md` (`hidden md:block`, padding `px-3 lg:px-4` ; colonnes secondaires masquées sous `lg` si nécessaire comme `Adresse` sur `/clients`) et remplacés par des cartes empilées sur mobile (`md:hidden`).
  - Éditeur de facture en 2 colonnes sur `lg+`, bascule par onglets sur `< lg`.
- **Impression A4** : `@page { size: A4 portrait; margin: 14mm; }`, `print:hidden` sur la navigation et les barres d'actions, rendu PDF serveur dédié sur `/factures/[id]/pdf`.

---

## 6. Instructions pour un futur modèle IA

### Règles impératives (ne jamais contourner)
1. **Montants en entiers FCFA uniquement** : le FCFA n'a pas de centimes. Toujours utiliser `Math.round()`, `bigint` en SQL et `number` entier en TypeScript. Ne jamais stocker de flottant pour un total. Toujours afficher avec `tabular-nums` et `formatFCFA()`.
2. **Calculs serveur faisant foi** : lors du passage à Supabase (Phase 3), le client calcule uniquement pour l'aperçu ; les fonctions RPC Postgres doivent recalculer `line_total`, `subtotal`, `discount_amount`, `tax_amount` et `total` côté serveur.
3. **Immutabilité & numérotation** : une facture émise (`sent`, `paid`, `cancelled`) ne doit plus être modifiable sur ses montants (brouillon uniquement). Le numéro séquentiel (`FAC-YYYY-XXXX`) est attribué sans trous uniquement au passage `draft -> sent`.
4. **Sécurité & RLS (Phases 3–4)** : activer Row Level Security sur chaque table dès sa création (`company_id = current_company_id()`), utiliser `security_invoker = true` sur les vues, valider toutes les mutations avec `zod`, utiliser `supabase.auth.getUser()` côté serveur (jamais `getSession()` seul) et ne jamais exposer `service_role` côté client.
5. **Respecter la règle UI** [`.agents/rules/izifacture-ui-design.md`](./.agents/rules/izifacture-ui-design.md) : réutiliser `src/components/ui/*`, ne pas dupliquer de composants, garder `loading.tsx`/`error.tsx`/`EmptyState`/`notFound()`, et vérifier les rendus à `375px`, `768px` et `1440px`.

### Pièges techniques connus dans ce dépôt
- **Dev vs Build (`next.config.mjs`)** : `distDir` vaut `.next-dev` en dev et `.next` en production pour éviter qu'un `npm run build` ne casse un `npm run dev` ouvert. Ne pas lancer deux instances `npm run dev` simultanément sur le même dossier (conflit `.next-dev` et casse de casse Windows `IZIFacture` vs `IziFacture`).
- **Route PDF** : garder `"@react-pdf/renderer"` dans `experimental.serverComponentsExternalPackages` et appeler `renderInvoicePdfBuffer()` depuis `InvoicePdfDocument.tsx` (éviter le JSX directement dans les fichiers `.ts`).
- **Shell Windows** : l'environnement tourne sous Windows PowerShell 5.1 (utiliser `;` et `$LASTEXITCODE`, pas `&&`).

### Commandes de vérification à exécuter après modification
```powershell
npm run typecheck; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run lint; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run build
```

### Prochaines étapes du plan (à reprendre)
- **Phase 3 — Base de données Supabase** : abstraire une interface commune dans `src/lib/data/` pour remplacer `mock-store.ts` par `supabase.ts`, créer les migrations SQL (`companies`, `clients`, `invoices`, `invoice_items`, `payments`, vue `invoices_view`, RLS, RPC `save_invoice`/`send_invoice`/`record_payment`/`dashboard_stats`, bucket Storage `logos`), générer `src/types/database.ts` et ajouter les tests d'intégration + RLS.
- **Phase 4 — Authentification** : `@supabase/ssr`, `middleware.ts` de protection `/(app)/*`, pages `(auth)` (`login`, `signup`, `forgot-password`, `reset-password`, `auth/callback`), onboarding entreprise.
- **Phase 5 — Landing page** : `src/app/(marketing)/page.tsx`, SEO (`sitemap.ts`, `robots.ts`, Open Graph).
- **Phase 6 — Sécurité, E2E & Déploiement** : en-têtes sécurité dans `next.config.mjs`, tests Playwright E2E, déploiement Vercel + Supabase cloud.
