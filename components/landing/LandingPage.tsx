"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, BrainCircuit, Camera, RefreshCw } from "lucide-react";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

export function LandingPage() {
  const { t } = useTranslations();

  return (
    <div className="min-h-screen bg-zinc-950 text-white selection:bg-white selection:text-zinc-950">
      <style>{`
        @keyframes fade-up {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes subtle-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        .animate-fade-up {
          animation: fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease both;
        }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .delay-400 { animation-delay: 400ms; }
        .delay-500 { animation-delay: 500ms; }
        .delay-600 { animation-delay: 600ms; }
        .delay-700 { animation-delay: 700ms; }
        .delay-800 { animation-delay: 800ms; }
      `}</style>

      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <span className="animate-fade-in text-sm font-semibold tracking-wide text-white/90">
            {t.common.appName}
          </span>
          <div className="flex items-center gap-3">
            <LanguageSwitcher variant="ghost" className="text-zinc-400 hover:text-white" />
            <Link
              href="/login"
              className="animate-fade-in delay-200 text-sm text-zinc-400 transition-colors hover:text-white"
            >
              {t.landing.nav.signIn}
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-6">
        {/* Subtle radial glow */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          aria-hidden="true"
          style={{
            width: "min(800px, 90vw)",
            height: "min(800px, 90vw)",
            background:
              "radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <p className="animate-fade-up text-xs font-medium tracking-[0.3em] uppercase text-zinc-500">
            {t.landing.hero.tagline}
          </p>

          <h1 className="animate-fade-up delay-200 mt-8 text-5xl font-semibold leading-[1.08] tracking-tight sm:text-7xl md:text-8xl">
            {t.landing.hero.titleLine1}
            <br />
            <span className="text-zinc-400">
              {t.landing.hero.titleLine2}
            </span>
          </h1>

          <p className="animate-fade-up delay-400 mx-auto mt-8 max-w-lg text-base leading-relaxed text-zinc-400 sm:text-lg">
            {t.landing.hero.description}
          </p>

          <div className="animate-fade-up delay-600 mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button
              asChild
              className="h-12 rounded-full bg-white px-8 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
            >
              <Link href="/signup">
                {t.landing.hero.cta}
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>

          <p className="animate-fade-up delay-700 mt-6 text-xs text-zinc-600">
            {t.landing.hero.subtext}
          </p>
        </div>

        {/* Scroll indicator */}
        <div className="animate-fade-in delay-800 absolute bottom-10 left-1/2 -translate-x-1/2">
          <div
            className="h-8 w-[1px] bg-zinc-700"
            style={{ animation: "subtle-pulse 2s ease-in-out infinite" }}
          />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-t border-zinc-800/60 px-6 py-32 sm:py-40">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-medium tracking-[0.3em] uppercase text-zinc-500">
            {t.landing.howItWorks.label}
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            {t.landing.howItWorks.title}
          </h2>

          <div className="mt-20 grid gap-16 sm:grid-cols-3 sm:gap-8">
            {[
              {
                step: "01",
                title: t.landing.howItWorks.step1Title,
                desc: t.landing.howItWorks.step1Desc,
              },
              {
                step: "02",
                title: t.landing.howItWorks.step2Title,
                desc: t.landing.howItWorks.step2Desc,
              },
              {
                step: "03",
                title: t.landing.howItWorks.step3Title,
                desc: t.landing.howItWorks.step3Desc,
              },
            ].map((item) => (
              <div key={item.step}>
                <span className="font-mono text-xs text-zinc-600">
                  {item.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="border-t border-zinc-800/60 px-6 py-32 sm:py-40">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-medium tracking-[0.3em] uppercase text-zinc-500">
            {t.landing.features.label}
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            {t.landing.features.titleLine1}
            <br />
            <span className="text-zinc-500">{t.landing.features.titleLine2}</span>
          </h2>

          <div className="mt-20 grid gap-px overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-800/40 sm:grid-cols-3">
            {[
              {
                icon: BrainCircuit,
                title: t.landing.features.adaptiveTitle,
                desc: t.landing.features.adaptiveDesc,
              },
              {
                icon: Camera,
                title: t.landing.features.snapLogTitle,
                desc: t.landing.features.snapLogDesc,
              },
              {
                icon: RefreshCw,
                title: t.landing.features.weeklyTitle,
                desc: t.landing.features.weeklyDesc,
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-zinc-950 p-8 sm:p-10"
              >
                <feature.icon
                  className="size-5 text-zinc-500"
                  strokeWidth={1.5}
                />
                <h3 className="mt-6 text-base font-semibold tracking-tight">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONFIDENCE STRIP */}
      <section className="border-t border-zinc-800/60 px-6 py-32 sm:py-40">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold leading-snug tracking-tight sm:text-5xl">
            {t.landing.confidence.title}
            <span className="text-zinc-500">
              {" "}{t.landing.confidence.subtitle}
            </span>
          </h2>
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-px overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-800/40">
            {[
              { value: t.landing.confidence.proteinValue, label: t.landing.confidence.proteinLabel },
              { value: t.landing.confidence.lossValue, label: t.landing.confidence.lossLabel },
              { value: t.landing.confidence.adaptiveValue, label: t.landing.confidence.adaptiveLabel },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-zinc-950 px-3 py-6 text-center sm:px-6 sm:py-8"
              >
                <p className="font-mono text-lg font-semibold tracking-tight sm:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-zinc-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="border-t border-zinc-800/60 px-6 py-32 sm:py-40">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            {t.landing.finalCta.titleLine1}
            <br />
            {t.landing.finalCta.titleLine2}
          </h2>
          <p className="mt-6 text-base text-zinc-500">
            {t.landing.finalCta.description}
          </p>
          <div className="mt-10">
            <Button
              asChild
              className="h-12 rounded-full bg-white px-8 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
            >
              <Link href="/signup">
                {t.landing.finalCta.cta}
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-zinc-800/60 px-6 py-10">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <span className="text-xs text-zinc-600">
            {t.common.appName}
          </span>
          <div className="flex gap-6">
            <Link
              href="/login"
              className="text-xs text-zinc-600 transition-colors hover:text-zinc-400"
            >
              {t.landing.footer.signIn}
            </Link>
            <Link
              href="/signup"
              className="text-xs text-zinc-600 transition-colors hover:text-zinc-400"
            >
              {t.landing.footer.signUp}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
