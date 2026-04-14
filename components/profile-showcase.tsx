import Link from "next/link";
import { ExternalLink, Headphones, Lock, Sparkles } from "lucide-react";

import { AudioVisualizer } from "@/components/audio-visualizer";
import { ProfileViewCounter } from "@/components/profile-view-counter";
import type { UserProfile } from "@/lib/types";
import { getAccentShadow, getThemeStyle } from "@/lib/utils";

export function ProfileShowcase({ profile }: { profile: UserProfile }) {
  const avatar = profile.avatarUrl || profile.providerPhotoURL;

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-8 text-white" style={getThemeStyle(profile.theme)}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.15),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.15),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 bg-black/35" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white/65 backdrop-blur transition hover:border-cyan-300/35 hover:text-cyan-100"
          >
            <Lock className="h-3.5 w-3.5" />
            Super-Custom-Page
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white/55 backdrop-blur">
            direct link only
          </div>
        </div>

        <div className="grid flex-1 gap-8 lg:grid-cols-[1.08fr,0.92fr]">
          <section
            className="relative overflow-hidden rounded-[2.2rem] border border-white/10 bg-black/35 p-6 shadow-neon backdrop-blur md:p-8"
            style={{ boxShadow: getAccentShadow(profile.theme.accent) }}
          >
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.06),transparent_40%)]" />

            <div className="relative flex h-full flex-col">
              <div className="flex items-start justify-between gap-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-white/55">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: profile.theme.accent }} />
                  live page
                </div>
                <ProfileViewCounter username={profile.username} initialCount={profile.viewCount} />
              </div>

              <div className="mt-8 flex flex-col items-center text-center">
                <div className="h-28 w-28 overflow-hidden rounded-full border border-white/15 bg-black/35 shadow-[0_0_40px_rgba(255,255,255,0.12)]">
                  {avatar ? (
                    <img src={avatar} alt={profile.username} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl font-bold uppercase text-white/70">
                      {profile.username.slice(0, 1)}
                    </div>
                  )}
                </div>

                <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.12em] md:text-5xl" style={{ color: profile.theme.accent }}>
                  {profile.username}
                </h1>
                <p className="mt-5 max-w-2xl text-lg leading-8 text-white/88">{profile.bio}</p>
              </div>

              <div className="mt-8 flex-1">
                <div className="grid gap-3">
                  {profile.links.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/8 px-5 py-4 text-sm text-white/85 transition hover:-translate-y-0.5 hover:border-cyan-300/35 hover:bg-white/12"
                    >
                      <span className="font-medium">{link.title}</span>
                      <ExternalLink className="h-4 w-4 text-white/50 transition group-hover:text-cyan-100" />
                    </a>
                  ))}

                  {profile.links.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 px-4 py-6 text-sm text-white/45">
                      This page has no links yet.
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-black/35 p-5 shadow-neon backdrop-blur">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white/55">
                <Headphones className="h-3.5 w-3.5" />
                audio space
              </div>
              <p className="mt-4 text-sm leading-7 text-white/65">
                This profile opens through its direct link and can only be edited from the owner dashboard.
              </p>
            </div>

            {profile.musicUrl ? (
              <AudioVisualizer src={profile.musicUrl} accent={profile.theme.accent} />
            ) : (
              <div className="rounded-[2rem] border border-dashed border-white/10 bg-black/30 p-6 text-sm text-white/50 backdrop-blur">
                No music uploaded yet.
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

