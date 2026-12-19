import { NextResponse } from "next/server";
import {
  getClientById,
  getInvoiceById,
  getStoreCompany,
} from "@/lib/data/supabase-store";
import { renderInvoicePdfBuffer } from "@/lib/pdf/InvoicePdfDocument";
import { requireAuthUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuthUser();
  } catch {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const invoice = await getInvoiceById(params.id);
  if (!invoice) {
    return NextResponse.json(
      { error: "Facture introuvable." },
      { status: 404 }
    );
  }

  const [company, client] = await Promise.all([
    getStoreCompany(),
    getClientById(invoice.clientId),
  ]);

  const buffer = await renderInvoicePdfBuffer({ company, client, invoice });

  const url = new URL(request.url);
  const inline = url.searchParams.get("inline") === "1";
  const fileName = `${invoice.number ?? `BROUILLON-${invoice.id}`}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
