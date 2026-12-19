import React from "react";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import { formatDateFR } from "@/lib/dates";
import { STATUS_LABELS } from "@/lib/invoice";
import { formatAmount, formatFCFA } from "@/lib/money";
import type { Client, Company, Invoice } from "@/types";

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 16,
    marginBottom: 18,
  },
  companyBlock: {
    maxWidth: "55%",
  },
  brandBadge: {
    backgroundColor: "#111827",
    color: "#FFFFFF",
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  companyName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    color: "#111827",
    marginBottom: 2,
  },
  mutedText: {
    fontSize: 9,
    color: "#6B7280",
    lineHeight: 1.4,
  },
  invoiceMeta: {
    alignItems: "flex-end",
  },
  invoiceTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 16,
    color: "#111827",
    marginBottom: 4,
  },
  statusPill: {
    backgroundColor: "#FFF4EB",
    color: "#C25808",
    borderWidth: 1,
    borderColor: "#FBD5B5",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 2,
  },
  metaLabel: {
    fontSize: 9,
    color: "#6B7280",
  },
  metaValue: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  partiesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  partyCol: {
    width: "48%",
  },
  sectionLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#9CA3AF",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  partyName: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
    marginBottom: 2,
  },
  table: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F5F5F6",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  tableHeaderText: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#6B7280",
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  colDesc: { width: "48%" },
  colQty: { width: "12%", textAlign: "right" },
  colPrice: { width: "20%", textAlign: "right" },
  colTotal: { width: "20%", textAlign: "right" },
  totalsContainer: {
    alignItems: "flex-end",
    marginBottom: 20,
  },
  totalsBox: {
    width: 220,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  totalDivider: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 7,
    marginTop: 4,
  },
  grandTotalLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: "#111827",
  },
  grandTotalValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: "#F07B1D",
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 12,
    marginTop: "auto",
  },
  paymentMethods: {
    fontSize: 9,
    color: "#374151",
    marginBottom: 4,
  },
  footerNote: {
    fontSize: 8,
    color: "#9CA3AF",
    lineHeight: 1.4,
  },
});

interface InvoicePdfDocumentProps {
  company: Company;
  client: Client | null;
  invoice: Invoice;
}

export function InvoicePdfDocument({
  company,
  client,
  invoice,
}: InvoicePdfDocumentProps) {
  const initials = company.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <Document
      title={invoice.number ? `Facture ${invoice.number}` : "Facture Brouillon"}
      author={company.name}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.companyBlock}>
            <Text style={styles.brandBadge}>{initials || "IZ"}</Text>
            <Text style={styles.companyName}>{company.name}</Text>
            <Text style={styles.mutedText}>{company.address}</Text>
            <Text style={styles.mutedText}>
              {company.city}, {company.country}
            </Text>
            {company.taxId ? (
              <Text style={styles.mutedText}>{company.taxId}</Text>
            ) : null}
          </View>

          <View style={styles.invoiceMeta}>
            <Text style={styles.invoiceTitle}>
              {invoice.number ? `Facture ${invoice.number}` : "Facture Brouillon"}
            </Text>
            <Text style={styles.statusPill}>
              {STATUS_LABELS[invoice.effectiveStatus]}
            </Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Émission :</Text>
              <Text style={styles.metaValue}>
                {formatDateFR(invoice.issueDate)}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Échéance :</Text>
              <Text style={styles.metaValue}>
                {formatDateFR(invoice.dueDate)}
              </Text>
            </View>
          </View>
        </View>

        {/* Parties */}
        <View style={styles.partiesRow}>
          <View style={styles.partyCol}>
            <Text style={styles.sectionLabel}>Émetteur</Text>
            <Text style={styles.partyName}>{company.name}</Text>
            <Text style={styles.mutedText}>{company.phone}</Text>
            <Text style={styles.mutedText}>{company.email}</Text>
          </View>

          <View style={styles.partyCol}>
            <Text style={styles.sectionLabel}>Facturé à</Text>
            <Text style={styles.partyName}>
              {client?.name ?? invoice.clientName}
            </Text>
            {client?.address ? (
              <Text style={styles.mutedText}>{client.address}</Text>
            ) : null}
            <Text style={styles.mutedText}>
              {[client?.city ?? invoice.clientCity, client?.country]
                .filter(Boolean)
                .join(", ")}
            </Text>
            {client?.email ? (
              <Text style={styles.mutedText}>{client.email}</Text>
            ) : null}
            {client?.phone ? (
              <Text style={styles.mutedText}>{client.phone}</Text>
            ) : null}
            {client?.taxId ? (
              <Text style={styles.mutedText}>{client.taxId}</Text>
            ) : null}
          </View>
        </View>

        {/* Line Items */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.colDesc]}>Article</Text>
            <Text style={[styles.tableHeaderText, styles.colQty]}>Qté</Text>
            <Text style={[styles.tableHeaderText, styles.colPrice]}>
              Prix unit.
            </Text>
            <Text style={[styles.tableHeaderText, styles.colTotal]}>Total</Text>
          </View>

          {invoice.items.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colPrice}>{formatAmount(item.unitPrice)}</Text>
              <Text style={[styles.colTotal, { fontFamily: "Helvetica-Bold" }]}>
                {formatAmount(item.lineTotal)}
              </Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsContainer}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text style={styles.mutedText}>Sous-total</Text>
              <Text style={styles.metaValue}>
                {formatAmount(invoice.subtotal)}
              </Text>
            </View>

            {invoice.discountAmount > 0 ? (
              <View style={styles.totalRow}>
                <Text style={styles.mutedText}>Remise</Text>
                <Text style={styles.metaValue}>
                  -{formatAmount(invoice.discountAmount)}
                </Text>
              </View>
            ) : null}

            <View style={styles.totalRow}>
              <Text style={styles.mutedText}>
                {invoice.vatExempt
                  ? "TVA (Exonérée)"
                  : `TVA (${invoice.vatRate}%)`}
              </Text>
              <Text style={styles.metaValue}>
                {formatAmount(invoice.taxAmount)}
              </Text>
            </View>

            <View style={[styles.totalRow, styles.totalDivider]}>
              <Text style={styles.grandTotalLabel}>Total TTC</Text>
              <Text style={styles.grandTotalValue}>
                {formatFCFA(invoice.total)}
              </Text>
            </View>

            {invoice.amountPaid > 0 ? (
              <>
                <View style={styles.totalRow}>
                  <Text style={styles.mutedText}>Déjà payé</Text>
                  <Text style={styles.metaValue}>
                    {formatFCFA(invoice.amountPaid)}
                  </Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.metaValue}>Reste à payer</Text>
                  <Text style={styles.metaValue}>
                    {formatFCFA(invoice.balanceDue)}
                  </Text>
                </View>
              </>
            ) : null}
          </View>
        </View>

        {/* Notes */}
        {invoice.notes ? (
          <View style={{ marginBottom: 16 }}>
            <Text style={styles.sectionLabel}>Notes</Text>
            <Text style={styles.mutedText}>{invoice.notes}</Text>
          </View>
        ) : null}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.paymentMethods}>
            Moyens de paiement : {company.paymentMethods.join(" · ")}
          </Text>
          <Text style={styles.footerNote}>{company.footerNote}</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function renderInvoicePdfBuffer(
  props: InvoicePdfDocumentProps
): Promise<Buffer> {
  return renderToBuffer(InvoicePdfDocument(props));
}
