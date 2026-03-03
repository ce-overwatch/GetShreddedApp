export { LOCALES, DEFAULT_LOCALE, LOCALE_COOKIE_NAME, LOCALE_LABELS, RTL_LOCALES } from "./config";
export type { Locale } from "./config";
export type { Messages } from "./messages/en";

import type { Locale } from "./config";
import type { Messages } from "./messages/en";
import { LOCALES } from "./config";
import en from "./messages/en";
import ru from "./messages/ru";
import he from "./messages/he";

const messageMap: Record<Locale, Messages> = {
  en,
  ru,
  he,
};

export function getMessages(locale: Locale): Messages {
  return messageMap[locale] ?? messageMap.en;
}

export function getLocaleFromCookie(cookieValue: string | undefined | null): Locale {
  if (cookieValue && (LOCALES as readonly string[]).includes(cookieValue)) {
    return cookieValue as Locale;
  }
  return "en";
}
