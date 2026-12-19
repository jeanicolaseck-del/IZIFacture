"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    setIsLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-lg">Mot de passe oublié</CardTitle>
          <CardDescription>
            Recevez un lien pour réinitialiser votre mot de passe
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        {sent ? (
          <div className="space-y-4 text-center py-2">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-status-paidBg text-status-paidText">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm text-ink-label">
              Si un compte existe pour{" "}
              <span className="font-medium text-ink">{email}</span>, un email de
              réinitialisation a été envoyé.
            </p>
            <Link href="/login" className="block">
              <Button variant="secondary" size="md" className="w-full">
                Retour à la connexion
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg ? (
              <div
                role="alert"
                className="rounded-md border border-status-overdueBorder bg-status-overdueBg px-3 py-2 text-xs font-medium text-status-overdueText"
              >
                {errorMsg}
              </div>
            ) : null}

            <div>
              <label
                htmlFor="forgot-email"
                className="mb-1.5 block text-xs font-medium text-ink-label"
              >
                Adresse email
              </label>
              <Input
                id="forgot-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@entreprise.sn"
                leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              isLoading={isLoading}
            >
              Envoyer le lien
            </Button>

            <Link
              href="/login"
              className="group inline-flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-medium text-ink-muted hover:text-brand transition-colors"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              Retour à la connexion
            </Link>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
