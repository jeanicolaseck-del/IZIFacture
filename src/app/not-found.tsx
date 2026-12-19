import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-muted p-4">
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-8 text-center shadow-card">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-semibold text-ink">Page introuvable</h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          La page demandée n&apos;existe pas encore ou a été déplacée.
        </p>
        <div className="mt-5">
          <Link href="/dashboard">
            <Button variant="primary">Retour au tableau de bord</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
