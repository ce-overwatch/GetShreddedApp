"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n/config";

interface LanguageSwitcherProps {
  variant?: "ghost" | "outline" | "default";
  size?: "sm" | "default" | "icon";
  className?: string;
}

export function LanguageSwitcher({
  variant = "ghost",
  size = "sm",
  className,
}: LanguageSwitcherProps) {
  const { locale, setLocale } = useLanguage();
  const otherLocale: Locale = locale === "en" ? "ru" : "en";

  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => setLocale(otherLocale)}
      className={className}
      aria-label={`Switch to ${LOCALE_LABELS[otherLocale]}`}
    >
      {otherLocale.toUpperCase()}
    </Button>
  );
}
