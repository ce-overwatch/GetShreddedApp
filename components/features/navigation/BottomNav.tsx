"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, BookOpen, BarChart3, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useTranslations();

  const tabs = [
    { href: "/home", label: t.nav.home, icon: Home },
    { href: "/calendar", label: t.nav.calendar, icon: Calendar },
    { href: "/journal", label: t.nav.journal, icon: BookOpen },
    { href: "/insights", label: t.nav.insights, icon: BarChart3 },
    { href: "/profile", label: t.nav.profile, icon: User },
  ];

  return (
    <nav
      aria-label={t.nav.mainNavigation}
      data-testid="bottom-nav"
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {tabs.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              data-testid={`nav-${label.toLowerCase()}`}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 py-2 text-xs transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
