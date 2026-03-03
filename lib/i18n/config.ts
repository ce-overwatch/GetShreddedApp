export const LOCALES = ["en", "ru", "he"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE_NAME = "locale";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  ru: "Русский",
  he: "עברית",
};

export const RTL_LOCALES: readonly Locale[] = ["he"];
