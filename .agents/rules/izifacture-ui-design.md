---
trigger: always_on
description: Règle UI, design system, animations de boutons, responsive et conventions FCFA pour toutes les pages d'IZIFacture (inspirée du Dashboard validé).
---

# IZIFacture — Règle Design System, UI & Pages

Appliquer strictement cette charte sur toutes les nouvelles pages et composants (`Factures`, `Nouvelle facture`, `Détail`, `Clients`, `Paramètres`, `Auth`, `Landing`), en cohérence exacte avec le Dashboard validé.

## 1. Couleurs & Tokens Tailwind (zéro couleur en dur)

Ne jamais écrire de codes hexadécimaux en dur dans les pages ou composants : utiliser exclusivement les tokens définis dans `tailwind.config.ts` et `src/app/globals.css`.

- **Accent marque** : `bg-brand` (`#F07B1D`), `hover:bg-brand-hover` (`#D96A10`), `bg-brand-soft` (`#FFF4EB`), `border-brand-border` (`#FBD5B5`).
- **Surfaces** : `bg-surface` (`#FFFFFF`) pour les cartes, formulaires, sidebar et topbar ; `bg-surface-muted` (`#F5F5F6`) pour le fond de page, les en-têtes de tableau et les zones secondaires (ex. panneau d'aperçu) ; `bg-surface-subtle` (`#F9FAFB`) pour le survol de lignes et encarts.
- **Bordures** : `border-line` (`#E5E7EB`, 1 px) et `border-line-subtle` (`#F3F4F6`).
- **Textes** : `text-ink` (`#111827`) titres semi-bold ; `text-ink-label` (`#374151`) libellés ; `text-ink-muted` (`#6B7280`) texte secondaire ; `text-ink-subtle` (`#9CA3AF`) placeholders et sous-titres de menu.
- **Statuts facture** : `status-paid*` (vert emerald), `status-sent*` (orange), `status-draft*` (gris), `status-overdue*` (rouge).
- **Typographie** : police `Inter` (`font-sans`), `14px` de base, titres de page `text-xl font-semibold tracking-tight text-ink sm:text-2xl`. Toujours ajouter `tabular-nums` sur les montants FCFA, quantités et dates.
- **Rayons & ombres** : `rounded-md` / `rounded-lg` et `shadow-card`.

## 2. Composants UI réutilisables (`src/components/ui/`)

Réutiliser systématiquement les primitives existantes au lieu de recréer des éléments HTML stylés à la main :

- `Button` (`primary`, `secondary`, `soft`, `ghost`, `danger` ; tailles `sm`, `md`, `lg` ; `leftIcon`, `rightIcon`, `isLoading`).
- `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`.
- `Badge` et `StatusBadge` (`src/components/invoices/StatusBadge.tsx`).
- `Input` et `Select` (`h-10`, icône gauche `lucide-react`, toujours renseigner `id` et `name`).
- `SegmentedControl` pour les filtres ou sélecteurs de mode (`Ce mois / Ce trimestre / Cette année`, `Standard / Split / Recurring`).
- `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` (en-têtes `11px` MAJUSCULES gris sur fond `bg-surface-muted`, padding `px-3 lg:px-4`).
- `EmptyState` (avec icône et CTA) et `Skeleton` (pour `loading.tsx`).

## 3. Animations des boutons & micro-interactions

Respecter le même niveau de finition tactile sur tous les contrôles interactifs, avec prise en charge obligatoire de `prefers-reduced-motion` (`motion-reduce:transition-none motion-reduce:transform-none`) :

- **Boutons `<Button>`** : élévation au survol (`hover:-translate-y-0.5`), reflet lumineux diagonal sur `primary`, compression tactile au clic (`active:scale-[0.97]`), léger zoom sur `leftIcon` et décalage vers la droite sur `rightIcon`.
- **`<SegmentedControl>`** : pastille blanche glissante (`transition-all duration-200 ease-out`) synchronisée par `ResizeObserver`, avec `w-fit self-start sm:self-auto`.
- **Boutons icônes & liens d'action** :
  - Fermeture (`×`) : rotation douce `group-hover:rotate-90` + `active:scale-95`.
  - Liens d'action (ex. *Voir tout →*) : fond `hover:bg-brand-soft`, flèche `group-hover:translate-x-0.5` ou `group-hover:translate-x-1`.
  - Liens de navigation sidebar : léger glissement `hover:translate-x-0.5` et `group-hover:scale-110` sur l'icône.

## 4. Layout & Responsive (375 px, 768 px, 1440 px)

- Toutes les pages applicatives vivent dans `src/app/(app)/` pour hériter d'`AppShell` (`Sidebar` fixe `w-64` dès `lg`, `Topbar` sticky `h-16`, `MobileNav` en tiroir hamburger `< lg`, conteneur `mx-auto max-w-7xl`).
- **Zéro débordement horizontal** (`scrollWidth <= innerWidth`) à `375px`, `768px` et `1440px`.
- **Tableaux responsive** : afficher `<Table>` à partir de `md` (`hidden md:block`) en veillant à ce que le tableau tienne sans rognage à `768px` (`px-3 lg:px-4`), et afficher une liste de cartes empilées sur mobile (`md:hidden`).
- **Alignement mobile/tablette** :
  - Ne pas laisser un badge ou un `SegmentedControl` s'étirer sur toute la largeur dans un conteneur `flex-col` (`items-start` sur `CardHeader`, ou `flex-row items-center justify-between` quand un badge doit rester à droite du titre).
  - Dans les grilles de cartes (type `StatCard`), aligner le contenu depuis le haut (`flex-col` sans `justify-between`) pour garder les chiffres alignés entre cartes de hauteurs différentes.
- **Éditeur scindé (Nouvelle / Modifier facture)** : formulaire à gauche, aperçu live `InvoicePreview` sur fond `bg-surface-muted` à droite sur desktop ; bascule par onglets sur mobile.

## 5. Règles métier & états de page

- **Montants FCFA** : toujours stockés/calculés en entiers (`computeLineTotal`, `computeTotals` dans `src/lib/invoice.ts`), affichés via `formatFCFA()` (`src/lib/money.ts`).
- **Dates** : affichées au format `jj/mm/aaaa` via `formatDateFR()` (`src/lib/dates.ts`).
- **Statuts** : calculés via `getEffectiveStatus()` et affichés via `<StatusBadge />`.
- **États obligatoires** : prévoir chargement (`loading.tsx` + `Skeleton`), vide (`EmptyState`), erreur (`error.tsx`) et `notFound()` pour les IDs inconnus.
