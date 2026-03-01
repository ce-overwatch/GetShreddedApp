import { cookies } from "next/headers";
import { getLocaleFromCookie, getMessages, LOCALE_COOKIE_NAME } from "@/lib/i18n";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  const t = getMessages(locale);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-sm focus:ring-2 focus:ring-ring"
      >
        {t.common.skipToMainContent}
      </a>
      <main id="main-content" className="w-full max-w-md px-4">
        {children}
      </main>
    </div>
  );
}
