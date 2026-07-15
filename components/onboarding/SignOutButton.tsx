"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function SignOutButton() {
  const { t } = useTranslations();

  return (
    <div className="mb-4 flex justify-end">
      <Button
        variant="ghost"
        size="sm"
        className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        onClick={() => signOut({ callbackUrl: "/login" })}
        data-testid="onboarding-sign-out-button"
      >
        <LogOut className="mr-2 h-4 w-4" />
        {t.onboarding.signOut}
      </Button>
    </div>
  );
}
