"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  Download,
  Eye,
  FileCheck2,
  FileEdit,
  Percent,
  Plus,
  Repeat,
  Save,
  Split,
  Trash2,
  User,
  X,
} from "lucide-react";
import { saveInvoiceAction } from "@/app/(app)/factures/actions";
import { ClientFormModal } from "@/components/clients/ClientFormModal";
import { InvoicePreview } from "@/components/invoices/InvoicePreview";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import {
  PAYMENT_TERM_PRESETS,
  addPaymentTermDays,
  formatDateFR,
  getTodayISO,
} from "@/lib/dates";
import { computeTotals } from "@/lib/invoice";
import { computeLineTotal, formatAmount, formatFCFA } from "@/lib/money";
import { cn } from "@/lib/utils";
import type {
  Client,
  Company,
  DiscountType,
  Invoice,
  InvoiceMode,
} from "@/types";

interface LineDraft {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

interface InvoiceFormProps {
  company: Company;
  clients: Client[];
  initialInvoice?: Invoice | null;
}

const MODE_OPTIONS: {
  value: InvoiceMode;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "standard",
    label: "Standard",
    icon: <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    value: "split",
    label: "Échéancier",
    icon: <Split className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    value: "recurring",
    label: "Récurrente",
    icon: <Repeat className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

const MOBILE_VIEW_OPTIONS = [
  {
    value: "editor" as const,
    label: "Formulaire",
    icon: <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    value: "preview" as const,
    label: "Aperçu",
    icon: <Eye className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

export function InvoiceForm({
  company,
  clients,
  initialInvoice,
}: InvoiceFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const isEditing = Boolean(initialInvoice);

  const defaultIssue = initialInvoice?.issueDate ?? getTodayISO();
  const defaultDue =
    initialInvoice?.dueDate ??
    addPaymentTermDays(defaultIssue, company.defaultTermsDays);

  const [clientList, setClientList] = React.useState<Client[]>(clients);
  const [clientModalOpen, setClientModalOpen] = React.useState(false);

  const [clientId, setClientId] = React.useState<string>(
    initialInvoice?.clientId ?? clients[0]?.id ?? ""
  );
  const [mode, setMode] = React.useState<InvoiceMode>("standard");
  const [mobileView, setMobileView] = React.useState<"editor" | "preview">("editor");
  const [issueDate, setIssueDate] = React.useState<string>(defaultIssue);
  const [dueDate, setDueDate] = React.useState<string>(defaultDue);
  const [showTerms, setShowTerms] = React.useState<boolean>(false);

  const [lines, setLines] = React.useState<LineDraft[]>(() => {
    if (initialInvoice && initialInvoice.items.length > 0) {
      return initialInvoice.items.map((item) => ({
        id: item.id,
        description: item.description,
        quantity: String(item.quantity),
        unitPrice: String(item.unitPrice),
      }));
    }
    return [
      {
        id: "line_1",
        description: "",
        quantity: "1",
        unitPrice: "0",
      },
    ];
  });

  const [showDiscount, setShowDiscount] = React.useState<boolean>(
    Boolean(initialInvoice && initialInvoice.discountValue > 0)
  );
  const [discountType, setDiscountType] = React.useState<DiscountType>(
    initialInvoice?.discountType ?? "amount"
  );
  const [discountValue, setDiscountValue] = React.useState<string>(
    initialInvoice?.discountValue ? String(initialInvoice.discountValue) : "0"
  );
  const [vatExempt, setVatExempt] = React.useState<boolean>(
    initialInvoice?.vatExempt ?? false
  );
  const [notes, setNotes] = React.useState<string>(initialInvoice?.notes ?? "");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [submittingAction, setSubmittingAction] = React.useState<
    "draft" | "send" | null
  >(null);
  const [createModalOpen, setCreateModalOpen] = React.useState(false);
  const [modalSubmitting, setModalSubmitting] = React.useState<
    "download" | "save" | null
  >(null);

  const selectedClient = React.useMemo(
    () => clientList.find((c) => c.id === clientId) ?? null,
    [clientList, clientId]
  );

  const parsedLines = React.useMemo(() => {
    return lines.map((line) => {
      const qty = Math.max(0, Number.parseFloat(line.quantity.replace(",", ".")) || 0);
      const price = Math.max(0, Math.round(Number.parseFloat(line.unitPrice) || 0));
      return {
        id: line.id,
        description: line.description,
        quantity: qty,
        unitPrice: price,
        lineTotal: computeLineTotal(qty, price),
      };
    });
  }, [lines]);

  const totals = React.useMemo(() => {
    const rawDiscount = Number.parseFloat(discountValue) || 0;
    return computeTotals({
      items: parsedLines.map((l) => ({
        quantity: l.quantity,
        unitPrice: l.unitPrice,
      })),
      discountType,
      discountValue: showDiscount ? rawDiscount : 0,
      vatRate: initialInvoice?.vatRate ?? company.vatRate,
      vatExempt,
      amountPaid: initialInvoice?.amountPaid ?? 0,
    });
  }, [
    parsedLines,
    discountType,
    discountValue,
    showDiscount,
    company.vatRate,
    initialInvoice,
    vatExempt,
  ]);

  function addLine() {
    setLines((prev) => [
      ...prev,
      {
        id: `line_${Date.now().toString(36)}_${prev.length + 1}`,
        description: "",
        quantity: "1",
        unitPrice: "0",
      },
    ]);
  }

  function removeLine(id: string) {
    setLines((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((item) => item.id !== id);
    });
  }

  function updateLine(id: string, field: keyof Omit<LineDraft, "id">, val: string) {
    setLines((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  }

  function validateBeforeSave():
    | { valid: true; validItems: typeof parsedLines }
    | { valid: false } {
    setErrorMsg(null);
    if (!clientId) {
      setErrorMsg("Veuillez sélectionner un client.");
      return { valid: false };
    }

    const validItems = parsedLines.filter((l) => l.description.trim() !== "");
    if (validItems.length === 0) {
      setErrorMsg("Ajoutez au moins une ligne avec une description.");
      return { valid: false };
    }

    return { valid: true, validItems };
  }

  async function persistInvoice(action: "draft" | "send") {
    const check = validateBeforeSave();
    if (!check.valid) return null;

    const result = await saveInvoiceAction({
      id: initialInvoice?.id,
      clientId,
      issueDate,
      dueDate,
      discountType,
      discountValue: showDiscount ? Number.parseFloat(discountValue) || 0 : 0,
      vatRate: initialInvoice?.vatRate ?? company.vatRate,
      vatExempt,
      notes,
      items: check.validItems.map((l) => ({
        description: l.description,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
      })),
      action,
    });

    if (!result.ok) {
      setErrorMsg(result.error);
      showToast(result.error, "error");
      return null;
    }

    return result.invoice;
  }

  async function handleSubmit(action: "draft" | "send") {
    setSubmittingAction(action);
    const saved = await persistInvoice(action);
    setSubmittingAction(null);
    if (!saved) return;

    showToast(
      action === "send"
        ? `Facture ${saved.number} enregistrée avec succès.`
        : "Brouillon enregistré avec succès.",
      "success"
    );
    router.push(action === "send" ? "/factures" : `/factures/${saved.id}`);
    router.refresh();
  }

  function handleOpenCreateModal() {
    const check = validateBeforeSave();
    if (!check.valid) return;
    setCreateModalOpen(true);
  }

  async function triggerPdfDownload(invoiceId: string, filename: string) {
    const response = await fetch(`/factures/${invoiceId}/pdf`, {
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error("Impossible de générer le PDF.");
    }
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
  }

  async function handleConfirmCreate(shouldDownload: boolean) {
    setModalSubmitting(shouldDownload ? "download" : "save");
    const saved = await persistInvoice("send");
    if (!saved) {
      setModalSubmitting(null);
      setCreateModalOpen(false);
      return;
    }

    if (shouldDownload) {
      try {
        const filename = `${saved.number ?? saved.id}.pdf`;
        await triggerPdfDownload(saved.id, filename);
        showToast(
          `Facture ${saved.number} téléchargée et enregistrée.`,
          "success"
        );
      } catch {
        showToast(
          `Facture ${saved.number} enregistrée, mais le téléchargement PDF a échoué.`,
          "error"
        );
      }
    } else {
      showToast(`Facture ${saved.number} enregistrée dans vos factures.`, "success");
    }

    setModalSubmitting(null);
    setCreateModalOpen(false);
    router.push("/factures");
    router.refresh();
  }

  const cancelHref = initialInvoice
    ? `/factures/${initialInvoice.id}`
    : "/factures";

  return (
    <div className="space-y-4">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href={cancelHref}
          className="group inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-brand transition-colors"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          {isEditing ? "Retour à la facture" : "Retour aux factures"}
        </Link>
        <span className="text-xs text-ink-muted tabular-nums">
          Total en cours :{" "}
          <strong className="font-semibold text-ink">{formatFCFA(totals.total)}</strong>
        </span>
      </div>

      <div className="rounded-lg border border-line bg-surface shadow-card">
        {/* Sticky Editor Header Bar */}
        <div className="sticky top-16 z-10 flex flex-col gap-3 rounded-t-lg border-b border-line bg-surface/95 px-4 py-3.5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
                {isEditing
                  ? `Modifier ${initialInvoice?.number ?? "le brouillon"}`
                  : "Créer une facture"}
              </h1>
              {isEditing && initialInvoice?.status !== "draft" ? (
                <p className="mt-0.5 text-xs text-status-sentText">
                  Facture déjà émise : en production, seuls les brouillons restent modifiables.
                </p>
              ) : null}
            </div>

            <Link
              href={cancelHref}
              aria-label="Fermer l'éditeur"
              className="group flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink-muted transition-all duration-200 hover:bg-surface-muted hover:text-ink active:scale-95 sm:hidden"
            >
              <X className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <Button
              variant="secondary"
              size="md"
              onClick={() => handleSubmit("draft")}
              isLoading={submittingAction === "draft"}
              disabled={submittingAction !== null}
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            >
              Sauvegarder comme brouillon
            </Button>

            {!isEditing || initialInvoice?.status === "draft" ? (
              <Button
                variant="primary"
                size="md"
                onClick={handleOpenCreateModal}
                disabled={submittingAction !== null || modalSubmitting !== null}
                leftIcon={<FileCheck2 className="h-4 w-4" aria-hidden="true" />}
              >
                Créer une facture
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={() => handleSubmit("send")}
                isLoading={submittingAction === "send"}
                disabled={submittingAction !== null}
                leftIcon={<FileCheck2 className="h-4 w-4" aria-hidden="true" />}
              >
                Enregistrer la facture
              </Button>
            )}

            <Link
              href={cancelHref}
              aria-label="Fermer l'éditeur"
              className="group hidden h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-ink-muted transition-all duration-200 hover:bg-surface-muted hover:text-ink active:scale-95 sm:inline-flex"
            >
              <X className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
            </Link>
          </div>
        </div>

      {/* Mobile View Switcher (Formulaire vs Aperçu) */}
      <div className="border-b border-line bg-surface-subtle px-4 py-3 lg:hidden">
        <SegmentedControl
          ariaLabel="Basculer entre formulaire et aperçu"
          options={MOBILE_VIEW_OPTIONS}
          value={mobileView}
          onChange={setMobileView}
        />
      </div>

      {/* Split Editor Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Form Panel */}
        <div
          className={cn(
            "space-y-6 rounded-b-lg bg-surface p-4 sm:p-6 lg:col-span-6 lg:rounded-bl-lg lg:rounded-br-none lg:border-r lg:border-line",
            mobileView === "preview" ? "hidden lg:block" : "block"
          )}
        >
          {errorMsg ? (
            <div
              role="alert"
              className="rounded-md border border-status-overdueBorder bg-status-overdueBg px-3.5 py-2.5 text-xs font-medium text-status-overdueText"
            >
              {errorMsg}
            </div>
          ) : null}

          {/* Client Selector + Quick Add link */}
          <div className="space-y-3">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label
                  htmlFor="invoice-client"
                  className="mb-1.5 block text-xs font-medium text-ink-label"
                >
                  Client
                </label>
                <Select
                  id="invoice-client"
                  name="clientId"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
                >
                  <option value="">Sélectionner un client...</option>
                  {clientList.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} ({client.city})
                    </option>
                  ))}
                </Select>
              </div>

              <Button
                variant="secondary"
                size="md"
                onClick={() => setClientModalOpen(true)}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Nouveau client
              </Button>
            </div>

            {/* Segmented Mode Control (Standard / Échéancier / Récurrente) */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SegmentedControl
                ariaLabel="Type de facturation"
                options={MODE_OPTIONS}
                value={mode}
                onChange={setMode}
              />
              {mode !== "standard" ? (
                <span className="text-[11px] text-ink-muted">
                  Mode aperçu — facturation standard appliquée
                </span>
              ) : null}
            </div>
          </div>

          {/* Dates + Set Term */}
          <div className="space-y-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="invoice-issue-date"
                  className="mb-1.5 block text-xs font-medium text-ink-label"
                >
                  Date d&apos;émission
                </label>
                <Input
                  id="invoice-issue-date"
                  name="issueDate"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  leftIcon={<Calendar className="h-4 w-4" aria-hidden="true" />}
                  className="tabular-nums"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="invoice-due-date"
                    className="block text-xs font-medium text-ink-label"
                  >
                    Date d&apos;échéance
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowTerms((prev) => !prev)}
                    className="text-xs font-medium text-brand hover:text-brand-hover transition-colors"
                  >
                    Définir un délai
                  </button>
                </div>
                <Input
                  id="invoice-due-date"
                  name="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  leftIcon={<Calendar className="h-4 w-4" aria-hidden="true" />}
                  className="tabular-nums"
                />
              </div>
            </div>

            {showTerms ? (
              <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-line bg-surface-subtle p-2">
                <span className="text-[11px] font-medium text-ink-muted px-1">
                  Délai rapide :
                </span>
                {PAYMENT_TERM_PRESETS.map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() => {
                      setDueDate(addPaymentTermDays(issueDate, preset.days));
                      setShowTerms(false);
                    }}
                    className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-label transition-colors hover:border-brand-border hover:bg-brand-soft hover:text-brand-hover active:scale-[0.97]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Line Items Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">
                Détails des lignes
              </h2>
              <span className="text-xs text-ink-muted">
                {lines.length} ligne{lines.length > 1 ? "s" : ""}
              </span>
            </div>

            {/* Desktop bordered grid with dedicated column widths for 7-8 digit FCFA numbers */}
            <div className="overflow-hidden rounded-md border border-line">
              <div className="hidden border-b border-line bg-surface-muted text-[11px] font-semibold uppercase tracking-wider text-ink-muted sm:grid sm:grid-cols-[minmax(0,1fr)_64px_112px_112px_40px]">
                <div className="px-3 py-2">Description</div>
                <div className="border-l border-line px-2 py-2 text-right">
                  Qté
                </div>
                <div className="border-l border-line px-2 py-2 text-right">
                  Prix unit.
                </div>
                <div className="border-l border-line px-2 py-2 text-right">
                  Total
                </div>
                <div className="border-l border-line px-1 py-2 text-center">
                  <span className="sr-only">Action</span>
                </div>
              </div>

              <div className="divide-y divide-line bg-surface">
                {lines.map((line, index) => {
                  const computedLine = parsedLines[index];
                  return (
                    <div
                      key={line.id}
                      className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-[minmax(0,1fr)_64px_112px_112px_40px] sm:gap-0 sm:p-0"
                    >
                      <div className="min-w-0 sm:flex sm:items-center">
                        <label
                          htmlFor={`line-desc-${line.id}`}
                          className="mb-1 block text-[11px] font-medium text-ink-muted sm:sr-only"
                        >
                          Description
                        </label>
                        <input
                          id={`line-desc-${line.id}`}
                          name={`items[${index}].description`}
                          type="text"
                          value={line.description}
                          onChange={(e) =>
                            updateLine(line.id, "description", e.target.value)
                          }
                          placeholder="Ex: Développement interface web..."
                          className="h-9 w-full min-w-0 rounded-md border border-line bg-surface px-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none sm:h-10 sm:rounded-none sm:border-0"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2 sm:contents">
                        <div className="sm:border-l sm:border-line sm:flex sm:items-center">
                          <label
                            htmlFor={`line-qty-${line.id}`}
                            className="mb-1 block text-[11px] font-medium text-ink-muted sm:sr-only"
                          >
                            Qté
                          </label>
                          <input
                            id={`line-qty-${line.id}`}
                            name={`items[${index}].quantity`}
                            type="number"
                            min="0"
                            step="0.5"
                            value={line.quantity}
                            onChange={(e) =>
                              updateLine(line.id, "quantity", e.target.value)
                            }
                            className="h-9 w-full rounded-md border border-line bg-surface px-2 text-right text-sm text-ink tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none focus:border-brand focus:outline-none sm:h-10 sm:rounded-none sm:border-0"
                          />
                        </div>

                        <div className="sm:border-l sm:border-line sm:flex sm:items-center">
                          <label
                            htmlFor={`line-price-${line.id}`}
                            className="mb-1 block text-[11px] font-medium text-ink-muted sm:sr-only"
                          >
                            Prix unit.
                          </label>
                          <input
                            id={`line-price-${line.id}`}
                            name={`items[${index}].unitPrice`}
                            type="number"
                            min="0"
                            step="100"
                            value={line.unitPrice}
                            onChange={(e) =>
                              updateLine(line.id, "unitPrice", e.target.value)
                            }
                            className="h-9 w-full rounded-md border border-line bg-surface px-2 text-right text-sm text-ink tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none focus:border-brand focus:outline-none sm:h-10 sm:rounded-none sm:border-0"
                          />
                        </div>

                        <div className="sm:border-l sm:border-line flex flex-col justify-center sm:items-end px-2.5 overflow-hidden">
                          <span className="text-[11px] font-medium text-ink-muted sm:hidden">
                            Total
                          </span>
                          <span className="truncate text-xs font-semibold text-ink tabular-nums">
                            {formatAmount(computedLine?.lineTotal ?? 0)}
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-end sm:items-center sm:justify-center sm:border-l sm:border-line">
                        <button
                          type="button"
                          onClick={() => removeLine(line.id)}
                          disabled={lines.length <= 1}
                          aria-label={`Supprimer la ligne ${index + 1}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-status-overdueBg hover:text-status-overdueText disabled:pointer-events-none disabled:opacity-35"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Button
              variant="soft"
              size="sm"
              onClick={addLine}
              leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Ajouter une ligne
            </Button>
          </div>

          {/* Totals & Options */}
          <div className="space-y-4 border-t border-line pt-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-ink-label">
                <span>Sous-total</span>
                <span className="font-medium tabular-nums">
                  {formatAmount(totals.subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowDiscount((prev) => !prev)}
                  className="text-xs font-medium text-brand hover:text-brand-hover transition-colors"
                >
                  {showDiscount ? "Masquer la remise" : "Ajouter une remise"}
                </button>
                <span className="text-ink-muted tabular-nums">
                  {totals.discountAmount > 0
                    ? `-${formatAmount(totals.discountAmount)}`
                    : formatAmount(0)}
                </span>
              </div>

              {showDiscount ? (
                <div className="flex items-center gap-2 rounded-md border border-line bg-surface-subtle p-2.5">
                  <div className="w-28 shrink-0">
                    <Select
                      id="invoice-discount-type"
                      name="discountType"
                      value={discountType}
                      onChange={(e) =>
                        setDiscountType(e.target.value as DiscountType)
                      }
                      aria-label="Type de remise"
                    >
                      <option value="amount">FCFA</option>
                      <option value="percent">%</option>
                    </Select>
                  </div>
                  <Input
                    id="invoice-discount-value"
                    name="discountValue"
                    type="number"
                    min="0"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder="0"
                    className="text-right tabular-nums"
                    aria-label="Valeur de la remise"
                  />
                </div>
              ) : null}

              <div className="flex items-center justify-between text-ink-label">
                <span>
                  {vatExempt
                    ? "TVA (Exonérée)"
                    : `TVA (${initialInvoice?.vatRate ?? company.vatRate}%)`}
                </span>
                <span className="font-medium tabular-nums">
                  {formatAmount(totals.taxAmount)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-line pt-2.5 text-base font-semibold text-ink">
                <span>Total TTC</span>
                <span className="tabular-nums">{formatFCFA(totals.total)}</span>
              </div>
            </div>

            {/* Pill Chips matching "Apply Surcharge" in screenshot */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setVatExempt((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.97]",
                  vatExempt
                    ? "border-brand-border bg-brand-soft text-brand-hover"
                    : "border-line bg-surface-subtle text-ink-label hover:bg-surface-muted"
                )}
              >
                <Percent className="h-3.5 w-3.5" aria-hidden="true" />
                Exonéré de TVA
                {vatExempt ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
              </button>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="invoice-notes"
                className="mb-1.5 block text-xs font-medium text-ink-label"
              >
                Notes ou conditions particulières
              </label>
              <textarea
                id="invoice-notes"
                name="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Acompte de 50% à la commande, solde par Wave ou virement..."
                className="w-full rounded-md border border-line bg-surface p-3 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
          </div>
        </div>

        {/* Right Live Preview Panel (bg-surface-muted like screenshot) */}
        <div
          className={cn(
            "rounded-b-lg bg-surface-muted p-4 sm:p-6 lg:col-span-6 lg:rounded-bl-none lg:rounded-br-lg lg:p-8",
            mobileView === "editor" ? "hidden lg:block" : "block"
          )}
        >
          <div className="lg:sticky lg:top-36">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Aperçu en direct
              </span>
              <span className="text-xs text-ink-muted tabular-nums">
                {formatFCFA(totals.total)} TTC
              </span>
            </div>

            <InvoicePreview
              company={company}
              client={selectedClient}
              number={initialInvoice?.number ?? null}
              status={initialInvoice?.effectiveStatus ?? "draft"}
              issueDate={issueDate}
              dueDate={dueDate}
              items={parsedLines}
              subtotal={totals.subtotal}
              discountAmount={totals.discountAmount}
              vatRate={initialInvoice?.vatRate ?? company.vatRate}
              vatExempt={vatExempt}
              taxAmount={totals.taxAmount}
              total={totals.total}
              amountPaid={initialInvoice?.amountPaid ?? 0}
              balanceDue={totals.balanceDue}
              notes={notes}
            />
          </div>
        </div>
      </div>
    </div>

      {/* Download & Save Confirmation Modal */}
      <Modal
        open={createModalOpen}
        onClose={() => {
          if (!modalSubmitting) setCreateModalOpen(false);
        }}
        title="Créer et enregistrer la facture"
        description="Téléchargez votre facture au format PDF puis retrouvez-la dans votre liste des factures."
        maxWidthClassName="max-w-md"
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-line bg-surface-subtle p-4 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-ink-muted">Client</span>
              <span className="font-semibold text-ink truncate">
                {selectedClient?.name ?? "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-ink-muted">Émission / Échéance</span>
              <span className="text-xs font-medium text-ink tabular-nums">
                {formatDateFR(issueDate)} → {formatDateFR(dueDate)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-ink-muted">Sous-total HT</span>
              <span className="text-xs font-medium text-ink tabular-nums">
                {formatAmount(totals.subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-ink-muted">
                {vatExempt ? "TVA (Exonérée)" : `TVA (${initialInvoice?.vatRate ?? company.vatRate}%)`}
              </span>
              <span className="text-xs font-medium text-ink tabular-nums">
                {formatAmount(totals.taxAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2">
              <span className="font-semibold text-ink">Total TTC</span>
              <span className="text-base font-semibold text-brand tabular-nums">
                {formatFCFA(totals.total)}
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-ink-muted">
            En confirmant, cette facture recevra un numéro officiel et sera enregistrée dans la liste des factures.
          </p>

          <div className="flex flex-col gap-2 pt-1">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              isLoading={modalSubmitting === "download"}
              disabled={modalSubmitting !== null}
              onClick={() => handleConfirmCreate(true)}
              leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
            >
              Télécharger le PDF et enregistrer
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setCreateModalOpen(false)}
                disabled={modalSubmitting !== null}
              >
                Annuler
              </Button>
              <Button
                variant="soft"
                size="md"
                isLoading={modalSubmitting === "save"}
                disabled={modalSubmitting !== null}
                onClick={() => handleConfirmCreate(false)}
              >
                Enregistrer seul
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      <ClientFormModal
        open={clientModalOpen}
        onClose={() => setClientModalOpen(false)}
        onSaved={(newClient) => {
          setClientList((prev) =>
            [...prev, newClient].sort((a, b) => a.name.localeCompare(b.name, "fr"))
          );
          setClientId(newClient.id);
          router.refresh();
        }}
      />
    </div>
  );
}
