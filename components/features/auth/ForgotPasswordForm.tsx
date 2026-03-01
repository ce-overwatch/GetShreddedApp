"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function ForgotPasswordForm() {
  const { t } = useTranslations();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Something went wrong");
      } else {
        setSent(true);
      }
    } catch {
      setError(t.common.somethingWentWrong);
    } finally {
      setIsLoading(false);
    }
  }

  if (sent) {
    return (
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">{t.auth.forgotPassword.sentTitle}</CardTitle>
          <CardDescription>
            {t.auth.forgotPassword.sentDescription}
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Link href="/login" className="w-full">
            <Button variant="outline" className="w-full">
              {t.auth.forgotPassword.backToLogin}
            </Button>
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">{t.auth.forgotPassword.title}</CardTitle>
        <CardDescription>
          {t.auth.forgotPassword.description}
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">{t.auth.forgotPassword.emailLabel}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t.auth.forgotPassword.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="forgot-email"
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading}
            data-testid="forgot-submit"
          >
            {isLoading ? t.auth.forgotPassword.submitting : t.auth.forgotPassword.submit}
          </Button>
          <p className="text-center text-sm text-zinc-500">
            {t.auth.forgotPassword.rememberPassword}{" "}
            <Link href="/login" className="font-medium text-zinc-900 underline dark:text-zinc-100">
              {t.auth.forgotPassword.signIn}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
