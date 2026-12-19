"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Card className="mx-auto mt-10 max-w-md">
      <CardContent className="flex flex-col items-center p-8 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-status-overdueBg text-status-overdueText">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-ink">
          Une erreur est survenue
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Impossible de charger cette page pour le moment.
        </p>
        <Button variant="primary" size="sm" className="mt-4" onClick={reset}>
          Réessayer
        </Button>
      </CardContent>
    </Card>
  );
}
