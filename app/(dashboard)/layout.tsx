import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { BottomNav } from "@/components/features/navigation/BottomNav";
import { OfflineSyncBanner } from "@/components/features/dashboard/OfflineSyncBanner";
import { cookies } from "next/headers";
import { getMessages, getLocaleFromCookie, LOCALE_COOKIE_NAME } from "@/lib/i18n";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    select: { onboardingComplete: true },
  });

  if (!profile?.onboardingComplete) {
    redirect("/onboarding");
  }

  const cookieStore = await cookies();
  const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  const t = getMessages(locale);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:shadow-lg"
      >
        {t.common.skipToMainContent}
      </a>
      <OfflineSyncBanner />
      <main id="main-content" className="mx-auto max-w-lg px-4 pb-20 pt-6">{children}</main>
      <BottomNav />
    </div>
  );
}
