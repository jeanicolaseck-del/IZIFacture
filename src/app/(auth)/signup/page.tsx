"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2, Lock, Mail, UserPlus } from "lucide-react";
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

export default function SignupPage() {
  const router = useRouter();
  const [companyName, setCompanyName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!companyName.trim()) {
      setErrorMsg("Le nom de votre entreprise est obligatoire.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          company_name: companyName.trim(),
        },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    setIsLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setConfirmationSent(true);
  }

  if (confirmationSent) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center p-7 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-status-paidBg text-status-paidText">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-lg font-semibold text-ink">
            Vérifiez votre boîte email
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Un lien de confirmation vient d&apos;être envoyé à{" "}
            <span className="font-medium text-ink">{email}</span>. Cliquez
            dessus pour activer votre espace{" "}
            <span className="font-medium text-ink">{companyName}</span>.
          </p>
          <Link href="/login" className="mt-5 w-full">
            <Button variant="secondary" size="md" className="w-full">
              Retour à la connexion
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-lg">Créer un compte</CardTitle>
          <CardDescription>
            Démarrez votre facturation en FCFA en moins d&apos;une minute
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
              htmlFor="signup-company"
              className="mb-1.5 block text-xs font-medium text-ink-label"
            >
              Nom de votre entreprise *
            </label>
            <Input
              id="signup-company"
              name="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Ex: Studio Ndar Digital"
              leftIcon={<Building2 className="h-4 w-4" aria-hidden="true" />}
              required
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="mb-1.5 block text-xs font-medium text-ink-label"
            >
              Adresse email professionnelle *
            </label>
            <Input
              id="signup-email"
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
            <label
              htmlFor="signup-password"
              className="mb-1.5 block text-xs font-medium text-ink-label"
            >
              Mot de passe (6 caractères min.) *
            </label>
            <Input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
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
            leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
          >
            Créer mon compte
          </Button>
        </form>

        <p className="mt-5 border-t border-line-subtle pt-4 text-center text-xs text-ink-muted">
          Vous avez déjà un compte ?{" "}
          <Link
            href="/login"
            className="font-medium text-brand hover:text-brand-hover transition-colors"
          >
            Se connecter
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
