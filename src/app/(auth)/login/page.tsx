"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, LogIn, Mail } from "lucide-react";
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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") ?? "/dashboard";
  const safeNext =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setIsLoading(false);

    if (error) {
      setErrorMsg("Email ou mot de passe incorrect.");
      return;
    }

    router.push(safeNext);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-lg">Connexion</CardTitle>
          <CardDescription>
            Accédez à votre espace de facturation IZIFacture
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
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
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-medium text-ink-label"
            >
              Adresse email
            </label>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@entreprise.sn"
              leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-ink-label"
              >
                Mot de passe
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-brand hover:text-brand-hover transition-colors"
              >
                Mot de passe oublié ?
              </Link>
            </div>
            <Input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            isLoading={isLoading}
            leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
          >
            Se connecter
          </Button>
        </form>

        <p className="mt-5 border-t border-line-subtle pt-4 text-center text-xs text-ink-muted">
          Pas encore de compte ?{" "}
          <Link
            href="/signup"
            className="font-medium text-brand hover:text-brand-hover transition-colors"
          >
            Créer un compte entreprise
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={null}>
      <LoginForm />
    </React.Suspense>
  );
}
