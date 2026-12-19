"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  Clock,
  FileText,
  Hash,
  ImagePlus,
  Mail,
  MapPin,
  Percent,
  Phone,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import {
  updateCompanyAction,
  uploadCompanyLogoAction,
} from "@/app/(app)/parametres/actions";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import type { Company, PaymentMethod } from "@/types";

type SettingsTab = "company" | "billing";

const ALL_PAYMENT_METHODS: PaymentMethod[] = [
  "Wave",
  "Orange Money",
  "MTN MoMo",
  "Virement bancaire",
  "Espèces",
];

const TAB_OPTIONS: {
  value: SettingsTab;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "company",
    label: "Entreprise",
    icon: <Building2 className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    value: "billing",
    label: "Facturation",
    icon: <FileText className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

export function SettingsClient({ company }: { company: Company }) {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = React.useState<SettingsTab>("company");
  const [name, setName] = React.useState(company.name);
  const [address, setAddress] = React.useState(company.address);
  const [city, setCity] = React.useState(company.city);
  const [country, setCountry] = React.useState(company.country);
  const [phone, setPhone] = React.useState(company.phone);
  const [email, setEmail] = React.useState(company.email);
  const [taxId, setTaxId] = React.useState(company.taxId ?? "");
  const [logoPath, setLogoPath] = React.useState<string | null>(
    company.logoPath ?? null
  );

  const [vatRate, setVatRate] = React.useState(String(company.vatRate));
  const [invoicePrefix, setInvoicePrefix] = React.useState(company.invoicePrefix);
  const [defaultTermsDays, setDefaultTermsDays] = React.useState(
    String(company.defaultTermsDays)
  );
  const [footerNote, setFooterNote] = React.useState(company.footerNote);
  const [paymentMethods, setPaymentMethods] = React.useState<PaymentMethod[]>(
    company.paymentMethods
  );

  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = React.useState(false);

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  function handleReset() {
    setErrorMsg(null);
    setName(company.name);
    setAddress(company.address);
    setCity(company.city);
    setCountry(company.country);
    setPhone(company.phone);
    setEmail(company.email);
    setTaxId(company.taxId ?? "");
    setLogoPath(company.logoPath ?? null);
    setVatRate(String(company.vatRate));
    setInvoicePrefix(company.invoicePrefix);
    setDefaultTermsDays(String(company.defaultTermsDays));
    setFooterNote(company.footerNote);
    setPaymentMethods(company.paymentMethods);
    showToast("Modifications annulées.", "info");
  }

  function togglePaymentMethod(method: PaymentMethod) {
    setPaymentMethods((prev) => {
      if (prev.includes(method)) {
        if (prev.length <= 1) {
          showToast("Conservez au moins un moyen de paiement.", "info");
          return prev;
        }
        return prev.filter((m) => m !== method);
      }
      return [...prev, method];
    });
  }

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("Le logo ne doit pas dépasser 2 Mo.", "error");
      return;
    }

    setIsUploadingLogo(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await uploadCompanyLogoAction(formData);
    setIsUploadingLogo(false);

    if (!res.ok) {
      showToast(res.error, "error");
      return;
    }

    setLogoPath(res.logoUrl);
    showToast("Logo téléversé sur Supabase Storage.", "success");
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Le nom de l'entreprise est obligatoire.");
      setActiveTab("company");
      return;
    }

    setIsSaving(true);
    const res = await updateCompanyAction({
      name,
      address,
      city,
      country,
      phone,
      email,
      taxId,
      logoPath,
      vatRate: Number.parseFloat(vatRate) || 0,
      invoicePrefix,
      defaultTermsDays: Number.parseInt(defaultTermsDays, 10) || 0,
      footerNote,
      paymentMethods,
    });
    setIsSaving(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      showToast(res.error, "error");
      return;
    }

    showToast("Paramètres enregistrés avec succès.", "success");
    router.refresh();
  }

  const nextInvoicePreview = `${
    (invoicePrefix.trim().toUpperCase() || "FAC")
  }-${new Date().getFullYear()}-${String(company.nextNumber).padStart(4, "0")}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            Paramètres
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Personnalisez les informations de votre entreprise, la TVA et vos préférences de facturation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="md"
            onClick={handleReset}
            disabled={isSaving}
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          >
            Réinitialiser
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSaving}
            leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
          >
            Enregistrer
          </Button>
        </div>
      </div>

      {/* Section Switcher */}
      <SegmentedControl
        ariaLabel="Sections des paramètres"
        options={TAB_OPTIONS}
        value={activeTab}
        onChange={setActiveTab}
      />

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-md border border-status-overdueBorder bg-status-overdueBg px-4 py-3 text-xs font-medium text-status-overdueText"
        >
          {errorMsg}
        </div>
      ) : null}

      {/* Tab 1: Entreprise */}
      {activeTab === "company" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader>
              <div>
                <CardTitle>Informations de l&apos;entreprise</CardTitle>
                <CardDescription>
                  Ces informations apparaissent en en-tête de toutes vos factures et impressions.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label
                  htmlFor="company-name"
                  className="mb-1.5 block text-xs font-medium text-ink-label"
                >
                  Nom de l&apos;entreprise *
                </label>
                <Input
                  id="company-name"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  leftIcon={<Building2 className="h-4 w-4" aria-hidden="true" />}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="company-address"
                  className="mb-1.5 block text-xs font-medium text-ink-label"
                >
                  Adresse
                </label>
                <Input
                  id="company-address"
                  name="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  leftIcon={<MapPin className="h-4 w-4" aria-hidden="true" />}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="company-city"
                    className="mb-1.5 block text-xs font-medium text-ink-label"
                  >
                    Ville
                  </label>
                  <Input
                    id="company-city"
                    name="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div>
                  <label
                    htmlFor="company-country"
                    className="mb-1.5 block text-xs font-medium text-ink-label"
                  >
                    Pays
                  </label>
                  <Input
                    id="company-country"
                    name="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="company-phone"
                    className="mb-1.5 block text-xs font-medium text-ink-label"
                  >
                    Téléphone
                  </label>
                  <Input
                    id="company-phone"
                    name="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    leftIcon={<Phone className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>
                <div>
                  <label
                    htmlFor="company-email"
                    className="mb-1.5 block text-xs font-medium text-ink-label"
                  >
                    Email de facturation
                  </label>
                  <Input
                    id="company-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="company-tax-id"
                  className="mb-1.5 block text-xs font-medium text-ink-label"
                >
                  NINEA / RCCM / NIF
                </label>
                <Input
                  id="company-tax-id"
                  name="taxId"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="Ex: NINEA 008492174 2G3"
                  leftIcon={<Hash className="h-4 w-4" aria-hidden="true" />}
                />
              </div>
            </CardContent>
          </Card>

          {/* Logo Card */}
          <Card className="lg:col-span-4 h-fit">
            <CardHeader>
              <div>
                <CardTitle>Logo de l&apos;entreprise</CardTitle>
                <CardDescription>PNG, JPG, SVG ou WebP (max 2 Mo)</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                {logoPath ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoPath}
                    alt={`Logo ${name}`}
                    className="h-16 w-16 rounded-lg border border-line object-contain bg-surface p-1"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-ink text-lg font-bold text-white">
                    {initials || "IZ"}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {name || "Votre entreprise"}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {[city, country].filter(Boolean).join(", ")}
                  </p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                id="company-logo-input"
                name="logo"
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                onChange={handleLogoChange}
                className="sr-only"
              />

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="soft"
                  size="sm"
                  isLoading={isUploadingLogo}
                  onClick={() => fileInputRef.current?.click()}
                  leftIcon={<ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {logoPath ? "Changer le logo" : "Importer un logo"}
                </Button>
                {logoPath ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLogoPath(null)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    className="text-status-overdueText hover:bg-status-overdueBg hover:text-status-overdueText"
                  >
                    Retirer
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Tab 2: Facturation */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <div>
                <CardTitle>Règles de facturation</CardTitle>
                <CardDescription>
                  Paramètres appliqués par défaut lors de la création de nouvelles factures.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="billing-vat"
                    className="mb-1.5 block text-xs font-medium text-ink-label"
                  >
                    TVA par défaut (%)
                  </label>
                  <Input
                    id="billing-vat"
                    name="vatRate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={vatRate}
                    onChange={(e) => setVatRate(e.target.value)}
                    leftIcon={<Percent className="h-4 w-4" aria-hidden="true" />}
                    className="tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="billing-prefix"
                    className="mb-1.5 block text-xs font-medium text-ink-label"
                  >
                    Préfixe facture
                  </label>
                  <Input
                    id="billing-prefix"
                    name="invoicePrefix"
                    value={invoicePrefix}
                    onChange={(e) => setInvoicePrefix(e.target.value)}
                    placeholder="FAC"
                    leftIcon={<Hash className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>

                <div>
                  <label
                    htmlFor="billing-terms"
                    className="mb-1.5 block text-xs font-medium text-ink-label"
                  >
                    Échéance (jours)
                  </label>
                  <Input
                    id="billing-terms"
                    name="defaultTermsDays"
                    type="number"
                    min="0"
                    max="365"
                    value={defaultTermsDays}
                    onChange={(e) => setDefaultTermsDays(e.target.value)}
                    leftIcon={<Clock className="h-4 w-4" aria-hidden="true" />}
                    className="tabular-nums"
                  />
                </div>
              </div>

              <div className="rounded-md border border-line bg-surface-subtle px-3.5 py-2.5 text-xs text-ink-muted">
                Aperçu du prochain numéro émis :{" "}
                <span className="font-semibold text-ink tabular-nums">
                  {nextInvoicePreview}
                </span>
              </div>

              <div>
                <label
                  htmlFor="billing-footer"
                  className="mb-1.5 block text-xs font-medium text-ink-label"
                >
                  Mentions de bas de facture
                </label>
                <textarea
                  id="billing-footer"
                  name="footerNote"
                  rows={3}
                  value={footerNote}
                  onChange={(e) => setFooterNote(e.target.value)}
                  className="w-full rounded-md border border-line bg-surface p-3 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5 h-fit">
            <CardHeader>
              <div>
                <CardTitle>Moyens de paiement</CardTitle>
                <CardDescription>
                  Sélectionnez les modes affichés sur vos factures
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {ALL_PAYMENT_METHODS.map((method) => {
                  const active = paymentMethods.includes(method);
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => togglePaymentMethod(method)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-all duration-150 active:scale-[0.97]",
                        active
                          ? "border-brand-border bg-brand-soft text-brand-hover shadow-card"
                          : "border-line bg-surface text-ink-label hover:bg-surface-muted"
                      )}
                    >
                      {active ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : null}
                      <span>{method}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-ink-muted">
                Ces options apparaissent dans le pied de vos factures et dans le bloc récapitulatif du tableau de bord.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </form>
  );
}
