"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { Locale } from "./config";
import { DEFAULT_LOCALE, LOCALE_COOKIE_NAME, RTL_LOCALES } from "./config";
import type { Messages } from "./messages/en";
import { getMessages } from "./index";

interface LanguageContextValue {
  locale: Locale;
  t: Messages;
  setLocale: (locale: Locale) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

interface LanguageProviderProps {
  initialLocale?: Locale;
  children: React.ReactNode;
}

export function LanguageProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: LanguageProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const t = useMemo(() => getMessages(locale), [locale]);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    // Persist to cookie (365 days)
    document.cookie = `${LOCALE_COOKIE_NAME}=${newLocale};path=/;max-age=${365 * 24 * 60 * 60};SameSite=Lax`;
    // Update html lang and dir attributes
    document.documentElement.lang = newLocale;
    document.documentElement.dir = RTL_LOCALES.includes(newLocale) ? "rtl" : "ltr";
  }, []);

  const value = useMemo(
    () => ({ locale, t, setLocale }),
    [locale, t, setLocale]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
