"use client";

import { useLanguage } from "./LanguageContext";

export function useTranslations() {
  const { t, locale } = useLanguage();
  return { t, locale };
}
