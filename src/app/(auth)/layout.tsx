import Link from "next/link";
import { Receipt } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-muted px-4 py-10">
      <div className="mb-6 flex items-center gap-2.5">
        <Link href="/login" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-white shadow-sm">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-semibold tracking-tight text-ink">
              IZIFacture
            </span>
            <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-hover">
              FCFA
            </span>
          </div>
        </Link>
      </div>

      <div className="w-full max-w-md">{children}</div>

      <p className="mt-6 text-center text-xs text-ink-muted">
        Facturation simple en FCFA pour entrepreneurs et PME.
      </p>
    </div>
  );
}
