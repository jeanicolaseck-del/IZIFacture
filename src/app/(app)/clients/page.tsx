import * as React from "react";
import type { Metadata } from "next";
import { ClientsListClient } from "@/components/clients/ClientsListClient";
import { listClients, listInvoices } from "@/lib/data/supabase-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clients",
};

export default async function ClientsPage() {
  const [clients, invoices] = await Promise.all([
    listClients(),
    listInvoices(),
  ]);

  return (
    <React.Suspense fallback={null}>
      <ClientsListClient clients={clients} invoices={invoices} />
    </React.Suspense>
  );
}
