import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight, Eye, ImagePlus, Lock, Sparkles } from "lucide-react";

import { LanguageToggle } from "@/components/language-toggle";
import { getDictionary, resolveLocale } from "@/lib/i18n/messages";
import { getOptionalSession } from "@/lib/auth/session";

export default async function HomePage() {
  const cookieStore = await cookies();
  const locale = resolveLocale(cookieStore.get("locale")?.value);
  const dictionary = getDictionary(locale);
  const session = await getOptionalSession();
  const primaryHref = session ? "/dashboard" : "/login";

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink px-4 py-8 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(251,113,133,0.15),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 bg-grid bg-[size:48px_48px] opacity-10" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.8)]" />
            <span className="text-xs uppercase tracking-[0.35em] text-white/60">Super-Custom-Page</span>
          </div>
          <LanguageToggle />
        </div>

        <section className="grid gap-8 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-neon backdrop-blur md:p-10 lg:grid-cols-[1.05fr,0.95fr]">
          <div className="flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/10 px-4 py-2 text-xs uppercase tracking-[0.35em] text-cyan-100/90">
              <Sparkles className="h-3.5 w-3.5" />
              {dictionary.landing.eyebrow}
            </div>
            <h1 className="mt-6 font-[family-name:var(--font-display)] text-5xl uppercase leading-[0.95] tracking-[0.12em] md:text-7xl">
              {dictionary.landing.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-white/68">{dictionary.landing.description}</p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={primaryHref}
                className="inline-flex items-center gap-2 rounded-2xl border border-cyan-300/35 bg-cyan-400/15 px-6 py-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-400/20"
              >
                {dictionary.landing.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!session ? (
                <Link
                  href="/login?mode=signup"
                  className="inline-flex items-center rounded-2xl border border-white/10 bg-black/20 px-6 py-4 text-sm font-semibold text-white/75 transition hover:border-white/20 hover:text-white"
                >
                  {dictionary.landing.secondaryCta}
                </Link>
              ) : null}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 p-6">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />
            <div className="pointer-events-none absolute -top-16 right-8 h-40 w-40 rounded-full bg-cyan-300/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 left-8 h-48 w-48 rounded-full bg-lime-300/10 blur-3xl" />

            <div className="relative space-y-5">
              <div className="rounded-[1.75rem] border border-cyan-300/15 bg-[linear-gradient(135deg,#050816_0%,#0b1120_50%,#102a43_100%)] p-6 shadow-[0_0_0_1px_rgba(34,211,238,0.18),0_24px_80px_rgba(5,8,22,0.75)]">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-[1.25rem] border border-white/10 bg-white/10" />
                  <div>
                    <p className="font-[family-name:var(--font-display)] text-2xl uppercase tracking-[0.18em]">builderdream</p>
                    <p className="text-sm text-white/60">Direct-link page with music, views, and owner-only editing.</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-3">
                  {["YouTube", "Discord", "Portfolio"].map((item) => (
                    <div key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80">
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
                  <Lock className="h-5 w-5 text-cyan-200" />
                  <p className="mt-4 text-sm font-semibold text-white">{dictionary.landing.featureAuth}</p>
                </div>
                <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
                  <ImagePlus className="h-5 w-5 text-lime-200" />
                  <p className="mt-4 text-sm font-semibold text-white">{dictionary.landing.featureProfile}</p>
                </div>
                <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
                  <Eye className="h-5 w-5 text-rose-200" />
                  <p className="mt-4 text-sm font-semibold text-white">{dictionary.landing.featureMusic}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
