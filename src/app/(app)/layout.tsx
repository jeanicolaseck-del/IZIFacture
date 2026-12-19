import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ToastProvider } from "@/components/ui/Toast";
import { getStoreCompany } from "@/lib/data/supabase-store";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let company;
  try {
    company = await getStoreCompany();
  } catch {
    redirect("/login");
  }

  return (
    <ToastProvider>
      <AppShell company={company}>{children}</AppShell>
    </ToastProvider>
  );
}
