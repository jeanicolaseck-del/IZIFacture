import type { Metadata } from "next";
import { InvoicesListClient } from "@/components/invoices/InvoicesListClient";
import { listInvoices } from "@/lib/data/supabase-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Factures",
};

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams?: { status?: string; q?: string };
}) {
  const invoices = await listInvoices();
  const statusParam = searchParams?.status;
  const initialStatus =
    statusParam === "draft" ||
    statusParam === "sent" ||
    statusParam === "paid" ||
    statusParam === "overdue"
      ? statusParam
      : "all";

  return (
    <InvoicesListClient
      invoices={invoices}
      initialStatus={initialStatus}
      initialSearch={searchParams?.q ?? ""}
    />
  );
}
