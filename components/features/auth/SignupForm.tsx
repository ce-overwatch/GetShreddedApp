"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleIcon } from "@/components/ui/GoogleIcon";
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

export function SignupForm() {
  const router = useRouter();
  const { t } = useTranslations();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError(t.auth.signup.passwordMismatch);
      return;
    }

    if (password.length < 8) {
      setError(t.auth.signup.passwordTooShort);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      // Auto sign in after registration
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(t.auth.signup.signInFailed);
      } else {
        router.push("/onboarding");
        router.refresh();
      }
    } catch {
      setError(t.common.somethingWentWrong);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">{t.auth.signup.title}</CardTitle>
        <CardDescription>
          {t.auth.signup.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => signIn("google", { callbackUrl: "/home" })}
          data-testid="signup-google"
        >
          <GoogleIcon className="mr-2 h-4 w-4" />
          {t.auth.continueWithGoogle}
        </Button>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">{t.auth.orDivider}</span>
          </div>
        </div>
      </CardContent>
      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">{t.auth.signup.nameLabel}</Label>
            <Input
              id="name"
              type="text"
              placeholder={t.auth.signup.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              data-testid="signup-name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{t.auth.signup.emailLabel}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t.auth.signup.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="signup-email"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t.auth.signup.passwordLabel}</Label>
            <Input
              id="password"
              type="password"
              placeholder={t.auth.signup.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              data-testid="signup-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">{t.auth.signup.confirmPasswordLabel}</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              data-testid="signup-confirm-password"
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading}
            data-testid="signup-submit"
          >
            {isLoading ? t.auth.signup.submitting : t.auth.signup.submit}
          </Button>
          <p className="text-center text-sm text-zinc-500">
            {t.auth.signup.hasAccount}{" "}
            <Link href="/login" className="font-medium text-zinc-900 underline dark:text-zinc-100">
              {t.auth.signup.signIn}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
