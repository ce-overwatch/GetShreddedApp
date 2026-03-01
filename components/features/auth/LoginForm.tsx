"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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

export function LoginForm() {
  const router = useRouter();
  const { t } = useTranslations();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      // Check if a session was established (signIn response is unreliable in Auth.js v5)
      const session = await getSession();
      if (session?.user) {
        router.push("/onboarding");
        router.refresh();
      } else {
        setError(t.auth.login.invalidCredentials);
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
        <CardTitle className="text-2xl font-bold">{t.auth.login.title}</CardTitle>
        <CardDescription>
          {t.auth.login.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => signIn("google", { callbackUrl: "/home" })}
          data-testid="login-google"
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
            <Label htmlFor="email">{t.auth.login.emailLabel}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t.auth.login.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="login-email"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t.auth.login.passwordLabel}</Label>
              <Link
                href="/forgot-password"
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                data-testid="forgot-password-link"
              >
                {t.auth.login.forgotPassword}
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              data-testid="login-password"
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading}
            data-testid="login-submit"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t.auth.login.submitting}
              </>
            ) : (
              t.auth.login.submit
            )}
          </Button>
          <p className="text-center text-sm text-zinc-500">
            {t.auth.login.noAccount}{" "}
            <Link href="/signup" className="font-medium text-zinc-900 underline dark:text-zinc-100">
              {t.auth.login.signUp}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
