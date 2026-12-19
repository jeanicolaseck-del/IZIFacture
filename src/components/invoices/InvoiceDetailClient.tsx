"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Download,
  Edit3,
  Printer,
  Send,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  deleteInvoiceAction,
  setInvoiceStatusAction,
} from "@/app/(app)/factures/actions";
import { InvoicePreview } from "@/components/invoices/InvoicePreview";
import { StatusBadge } from "@/components/invoices/StatusBadge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { formatDateFR } from "@/lib/dates";
import { formatFCFA } from "@/lib/money";
import type {
  Client,
  Company,
  Invoice,
  StoredInvoiceStatus,
} from "@/types";

interface InvoiceDetailClientProps {
  company: Company;
  client: Client | null;
  invoice: Invoice;
}

const STATUS_ACTIONS: {
  status: StoredInvoiceStatus;
  label: string;
  icon: React.ReactNode;
  allowedFrom: StoredInvoiceStatus[];
}[] = [
  {
    status: "sent",
    label: "Marquer comme envoyée",
    icon: <Send className="h-3.5 w-3.5 text-brand" aria-hidden="true" />,
    allowedFrom: ["draft", "paid"],
  },
  {
    status: "paid",
    label: "Marquer comme payée",
    icon: (
      <CheckCircle2
        className="h-3.5 w-3.5 text-status-paidText"
        aria-hidden="true"
      />
    ),
    allowedFrom: ["draft", "sent"],
  },
  {
    status: "cancelled",
    label: "Annuler la facture",
    icon: (
      <XCircle
        className="h-3.5 w-3.5 text-status-overdueText"
        aria-hidden="true"
      />
    ),
    allowedFrom: ["sent"],
  },
];

export function InvoiceDetailClient({
  company,
  client,
  invoice,
}: InvoiceDetailClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [statusMenuOpen, setStatusMenuOpen] = React.useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!statusMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setStatusMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [statusMenuOpen]);

  async function handleStatusChange(nextStatus: StoredInvoiceStatus) {
    setStatusMenuOpen(false);
    if (nextStatus === invoice.status) return;

    setIsUpdatingStatus(true);
    const result = await setInvoiceStatusAction(invoice.id, nextStatus);
    setIsUpdatingStatus(false);

    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }

    showToast("Statut de la facture mis à jour.", "success");
    router.refresh();
  }

  async function handleDelete() {
    setIsDeleting(true);
    const result = await deleteInvoiceAction(invoice.id);
    setIsDeleting(false);

    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }

    setConfirmDeleteOpen(false);
    showToast("Facture supprimée.", "success");
    router.push("/factures");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Actions */}
      <div className="flex flex-col gap-4 print:hidden sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/factures"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-brand transition-colors"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Retour aux factures
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              {invoice.number ?? "Facture en brouillon"}
            </h1>
            <StatusBadge status={invoice.effectiveStatus} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Dropdown */}
          <div className="relative" ref={menuRef}>
            <Button
              variant="secondary"
              size="md"
              onClick={() => setStatusMenuOpen((prev) => !prev)}
              isLoading={isUpdatingStatus}
              rightIcon={<ChevronDown className="h-4 w-4" aria-hidden="true" />}
            >
              Changer le statut
            </Button>

            {statusMenuOpen ? (
              <div
                role="menu"
                className="absolute left-0 sm:left-auto sm:right-0 z-30 mt-1.5 w-56 rounded-lg border border-line bg-surface p-1.5 shadow-lg"
              >
                {STATUS_ACTIONS.filter((opt) =>
                  opt.allowedFrom.includes(invoice.status)
                ).map((opt) => {
                  const isCurrent = opt.status === invoice.status;
                  return (
                    <button
                      key={opt.status}
                      type="button"
                      role="menuitem"
                      disabled={isCurrent}
                      onClick={() => handleStatusChange(opt.status)}
                      className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-medium text-ink-label transition-colors hover:bg-surface-muted hover:text-ink disabled:opacity-45 disabled:pointer-events-none"
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
                {invoice.status === "cancelled" ? (
                  <p className="px-3 py-2 text-xs text-ink-muted">
                    Facture annulée (aucune transition disponible).
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          {invoice.status === "draft" ? (
            <Link href={`/factures/${invoice.id}/modifier`}>
              <Button
                variant="soft"
                size="md"
                leftIcon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
              >
                Modifier
              </Button>
            </Link>
          ) : null}

          <a href={`/factures/${invoice.id}/pdf`} download>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
            >
              PDF
            </Button>
          </a>

          <Link href={`/factures/${invoice.id}/imprimer`}>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
            >
              Imprimer
            </Button>
          </Link>

          <Button
            variant="danger"
            size="md"
            onClick={() => setConfirmDeleteOpen(true)}
            leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
          >
            Supprimer
          </Button>
        </div>
      </div>

      {/* Main Content: Invoice Preview + History/Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 print:col-span-12">
          <div className="rounded-lg bg-surface-muted p-0 sm:p-5 sm:border sm:border-line print:bg-transparent print:p-0 print:border-0">
            <InvoicePreview
              company={company}
              client={client}
              number={invoice.number}
              status={invoice.effectiveStatus}
              issueDate={invoice.issueDate}
              dueDate={invoice.dueDate}
              items={invoice.items}
              subtotal={invoice.subtotal}
              discountAmount={invoice.discountAmount}
              vatRate={invoice.vatRate}
              vatExempt={invoice.vatExempt}
              taxAmount={invoice.taxAmount}
              total={invoice.total}
              amountPaid={invoice.amountPaid}
              balanceDue={invoice.balanceDue}
              notes={invoice.notes}
            />
          </div>
        </div>

        {/* Right Sidebar Info */}
        <div className="space-y-4 lg:col-span-4 print:hidden">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Récapitulatif</CardTitle>
                <CardDescription>Montants et encaissement</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Total TTC</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatFCFA(invoice.total)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Montant payé</span>
                <span className="font-medium text-status-paidText tabular-nums">
                  {formatFCFA(invoice.amountPaid)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-line-subtle pt-3">
                <span className="font-medium text-ink">Reste à payer</span>
                <span className="text-base font-semibold text-ink tabular-nums">
                  {formatFCFA(invoice.balanceDue)}
                </span>
              </div>

              {invoice.status !== "paid" && invoice.status !== "cancelled" ? (
                <Button
                  variant="primary"
                  size="md"
                  className="mt-2 w-full"
                  isLoading={isUpdatingStatus}
                  onClick={() => handleStatusChange("paid")}
                  leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                >
                  Marquer comme payée
                </Button>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Historique</CardTitle>
                <CardDescription>Suivi des étapes de la facture</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Créée le</span>
                <span className="font-medium text-ink tabular-nums">
                  {formatDateFR(invoice.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Émission</span>
                <span className="font-medium text-ink tabular-nums">
                  {formatDateFR(invoice.issueDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Échéance</span>
                <span className="font-medium text-ink tabular-nums">
                  {formatDateFR(invoice.dueDate)}
                </span>
              </div>
              {invoice.sentAt ? (
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Envoyée le</span>
                  <span className="font-medium text-brand-hover tabular-nums">
                    {formatDateFR(invoice.sentAt)}
                  </span>
                </div>
              ) : null}
              {invoice.paidAt ? (
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Payée le</span>
                  <span className="font-medium text-status-paidText tabular-nums">
                    {formatDateFR(invoice.paidAt)}
                  </span>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Supprimer cette facture ?"
        description={`Voulez-vous vraiment supprimer ${
          invoice.number ?? "ce brouillon"
        } pour ${invoice.clientName} ? Cette action est définitive.`}
        confirmLabel="Supprimer définitivement"
        isLoading={isDeleting}
      />
    </div>
  );
}
