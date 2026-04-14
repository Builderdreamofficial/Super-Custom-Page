"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, ImagePlus, Loader2, LogOut, Music4, Palette, Plus, Upload, X } from "lucide-react";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

import { storage } from "@/lib/firebase/client";
import type { ProfileLink, SessionUser, UpdateProfileInput, UserProfile } from "@/lib/types";
import { DEFAULT_THEME, MAX_LINKS } from "@/lib/types";
import { getPublicProfileUrl, getThemeStyle } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useLocale } from "@/hooks/use-locale";

const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9._-]{1,22}[a-z0-9])$/;
const solidPresets = ["#050816", "#101828", "#4c0519", "#0f172a"];
const gradientPresets = [
  "linear-gradient(135deg, #050816 0%, #0f172a 50%, #172554 100%)",
  "linear-gradient(135deg, rgba(10,10,18,0.88) 0%, rgba(72,15,46,0.84) 100%)",
  "linear-gradient(135deg, rgba(6,78,59,0.8) 0%, rgba(2,44,34,0.92) 100%)"
];
const overlayPresets = [
  "linear-gradient(135deg, rgba(3,7,18,0.7) 0%, rgba(15,23,42,0.82) 100%)",
  "linear-gradient(135deg, rgba(35,11,42,0.7) 0%, rgba(127,29,29,0.72) 100%)",
  "linear-gradient(135deg, rgba(2,44,34,0.7) 0%, rgba(8,47,73,0.7) 100%)"
];
const accentPresets = ["#22d3ee", "#bef264", "#f97316", "#f43f5e", "#f8fafc"];

function makeEmptyLink(): ProfileLink {
  return {
    id: crypto.randomUUID(),
    title: "",
    url: ""
  };
}

export function DashboardStudio({
  initialProfile,
  sessionUser
}: {
  initialProfile: UserProfile;
  sessionUser: SessionUser;
}) {
  const router = useRouter();
  const { user, signOutUser } = useAuth();
  const { locale, setLocale, t } = useLocale();
  const [form, setForm] = useState<UpdateProfileInput>({
    username: initialProfile.username,
    bio: initialProfile.bio,
    avatarUrl: initialProfile.avatarUrl || initialProfile.providerPhotoURL || "",
    links: initialProfile.links,
    musicUrl: initialProfile.musicUrl,
    musicPath: initialProfile.musicPath,
    theme: initialProfile.theme || DEFAULT_THEME,
    locale: initialProfile.locale || locale
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState<"avatar" | "music" | "background" | null>(null);
  const [usernameState, setUsernameState] = useState<"idle" | "checking" | "available" | "taken" | "invalid" | "reserved">("idle");

  const previewUrl = getPublicProfileUrl(form.username);

  function setLink(index: number, field: "title" | "url", value: string) {
    setForm((current) => ({
      ...current,
      links: current.links.map((link, linkIndex) => (linkIndex === index ? { ...link, [field]: value } : link))
    }));
  }

  function addLink() {
    setForm((current) =>
      current.links.length >= MAX_LINKS
        ? current
        : {
            ...current,
            links: [...current.links, makeEmptyLink()]
          }
    );
  }

  function removeLink(index: number) {
    setForm((current) => ({
      ...current,
      links: current.links.filter((_, linkIndex) => linkIndex !== index)
    }));
  }

  async function checkUsername(candidate: string) {
    const normalized = candidate.trim().toLowerCase();

    if (!normalized) {
      setUsernameState("idle");
      return;
    }

    if (!USERNAME_REGEX.test(normalized)) {
      setUsernameState("invalid");
      return;
    }

    setUsernameState("checking");

    try {
      const response = await fetch(`/api/username-check?username=${encodeURIComponent(normalized)}`);
      const data = (await response.json()) as { available: boolean; reason?: string };

      if (data.available) {
        setUsernameState("available");
        return;
      }

      setUsernameState(data.reason === "reserved" ? "reserved" : "taken");
    } catch {
      setUsernameState("idle");
    }
  }

  async function uploadAsset(file: File, folder: "avatar" | "music" | "background") {
    if (!user) {
      throw new Error("Please wait for your browser session to finish restoring.");
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase();
    const path = `users/${user.uid}/${folder}/${Date.now()}-${safeName}`;
    const fileRef = ref(storage, path);

    await uploadBytes(fileRef, file, {
      contentType: file.type
    });

    const downloadUrl = await getDownloadURL(fileRef);

    setForm((current) => {
      if (folder === "avatar") {
        return {
          ...current,
          avatarUrl: downloadUrl
        };
      }

      if (folder === "background") {
        return {
          ...current,
          theme: {
            ...current.theme,
            mode: "image",
            imageUrl: downloadUrl,
            value: current.theme.mode === "image" ? current.theme.value : overlayPresets[0]
          }
        };
      }

      return {
        ...current,
        musicUrl: downloadUrl,
        musicPath: path
      };
    });
  }

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
    folder: "avatar" | "music" | "background"
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const maxSize = folder === "music" ? 15 * 1024 * 1024 : 8 * 1024 * 1024;

    if (file.size > maxSize) {
      setError(folder === "music" ? "Music files must be under 15MB." : "Image files must be under 8MB.");
      return;
    }

    try {
      setError("");
      setStatus("");
      setUploading(folder);
      await uploadAsset(file, folder);
      setStatus(
        folder === "avatar"
          ? "Avatar uploaded."
          : folder === "background"
            ? "Background image uploaded."
            : "Music uploaded."
      );
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(null);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setStatus("");

    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          username: form.username.trim().toLowerCase()
        })
      });

      const data = (await response.json()) as { error?: string; profile?: UserProfile };

      if (!response.ok || !data.profile) {
        if (data.error === "reserved-username") {
          throw new Error("That username is reserved.");
        }

        if (data.error === "username-taken") {
          throw new Error("That username is already taken.");
        }

        throw new Error(data.error || "Unable to save your page.");
      }

      setForm({
        username: data.profile.username,
        bio: data.profile.bio,
        avatarUrl: data.profile.avatarUrl || data.profile.providerPhotoURL,
        links: data.profile.links,
        musicUrl: data.profile.musicUrl,
        musicPath: data.profile.musicPath,
        theme: data.profile.theme,
        locale: data.profile.locale
      });
      setStatus("Your page is live.");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save your page.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await signOutUser();
    router.push("/");
    router.refresh();
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink px-4 py-8 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.18),transparent_32%)]" />
      <div className="pointer-events-none absolute inset-0 bg-grid bg-[size:42px_42px] opacity-[0.09]" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-neon backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.35em] text-cyan-100/90">
              Super-Custom-Page
            </div>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.12em] md:text-5xl">
              {form.username || sessionUser.name || "creator panel"}
            </h1>
            <p className="mt-3 max-w-2xl text-white/65">{t("dashboard.subtitle")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm text-white/60">
              {sessionUser.email || initialProfile.email}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:border-rose-300/35 hover:text-rose-100"
            >
              <LogOut className="h-4 w-4" />
              {t("common.logout")}
            </button>
          </div>
        </div>

        <div className="grid gap-8 xl:grid-cols-[1.12fr,0.88fr]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-neon backdrop-blur">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.username")}</label>
                  <input
                    value={form.username}
                    onChange={(event) => {
                      const nextUsername = event.target.value.toLowerCase();
                      setForm((current) => ({
                        ...current,
                        username: nextUsername
                      }));
                      void checkUsername(nextUsername);
                    }}
                    placeholder="builderdream"
                    className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition focus:border-cyan-300/45"
                  />
                  <p className="text-sm text-white/45">{t("dashboard.usernameHelp")}</p>
                  <p className="text-sm text-cyan-100/80">
                    {usernameState === "checking" ? t("dashboard.usernameChecking") : ""}
                    {usernameState === "available" ? t("dashboard.usernameAvailable") : ""}
                    {usernameState === "taken" ? t("dashboard.usernameTaken") : ""}
                    {usernameState === "reserved" ? t("dashboard.usernameReserved") : ""}
                    {usernameState === "invalid" ? t("dashboard.usernameHelp") : ""}
                  </p>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.description")}</label>
                  <textarea
                    value={form.bio}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        bio: event.target.value
                      }))
                    }
                    rows={5}
                    maxLength={240}
                    placeholder={t("dashboard.descriptionPlaceholder")}
                    className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition focus:border-cyan-300/45"
                  />
                </div>

                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.avatar")}</span>
                  <span className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-3 text-sm text-white/70 transition hover:border-cyan-300/35 hover:text-white">
                    <span className="inline-flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      {uploading === "avatar" ? t("dashboard.avatarUploading") : t("dashboard.avatarCta")}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      disabled={!user}
                      onChange={(event) => void handleFileChange(event, "avatar")}
                    />
                  </span>
                </label>

                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.music")}</span>
                  <span className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-3 text-sm text-white/70 transition hover:border-cyan-300/35 hover:text-white">
                    <span className="inline-flex items-center gap-2">
                      <Music4 className="h-4 w-4" />
                      {uploading === "music" ? t("dashboard.musicUploading") : t("dashboard.musicCta")}
                    </span>
                    <input
                      type="file"
                      accept="audio/mpeg,audio/wav,audio/mp3,audio/ogg"
                      className="hidden"
                      disabled={!user}
                      onChange={(event) => void handleFileChange(event, "music")}
                    />
                  </span>
                </label>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-neon backdrop-blur">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.themeMode")}</label>
                  <select
                    value={form.theme.mode}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        theme: {
                          ...current.theme,
                          mode: event.target.value === "solid" || event.target.value === "image" ? event.target.value : "gradient",
                          value:
                            event.target.value === "solid"
                              ? solidPresets[0]
                              : event.target.value === "image"
                                ? overlayPresets[0]
                                : gradientPresets[0]
                        }
                      }))
                    }
                    className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition focus:border-cyan-300/45"
                  >
                    <option value="gradient">{t("dashboard.gradient")}</option>
                    <option value="solid">{t("dashboard.solid")}</option>
                    <option value="image">{t("dashboard.image")}</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.locale")}</label>
                  <select
                    value={form.locale}
                    onChange={(event) => {
                      const nextLocale = event.target.value === "fr" ? "fr" : "en";
                      setForm((current) => ({
                        ...current,
                        locale: nextLocale
                      }));
                      setLocale(nextLocale);
                    }}
                    className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition focus:border-cyan-300/45"
                  >
                    <option value="en">English</option>
                    <option value="fr">Francais</option>
                  </select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs uppercase tracking-[0.3em] text-white/45">
                    {form.theme.mode === "image" ? t("dashboard.overlay") : t("dashboard.themeValue")}
                  </label>
                  <input
                    value={form.theme.value}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        theme: {
                          ...current.theme,
                          value: event.target.value
                        }
                      }))
                    }
                    placeholder={
                      form.theme.mode === "image"
                        ? "linear-gradient(135deg, rgba(3,7,18,0.72) 0%, rgba(15,23,42,0.82) 100%)"
                        : "linear-gradient(135deg, #050816 0%, #0f172a 50%, #172554 100%)"
                    }
                    className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none transition focus:border-cyan-300/45"
                  />
                </div>

                <label className="space-y-2 md:col-span-2">
                  <span className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.backgroundImage")}</span>
                  <span className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-3 text-sm text-white/70 transition hover:border-cyan-300/35 hover:text-white">
                    <span className="inline-flex items-center gap-2">
                      <ImagePlus className="h-4 w-4" />
                      {uploading === "background" ? t("dashboard.backgroundUploading") : t("dashboard.backgroundCta")}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      disabled={!user}
                      onChange={(event) => void handleFileChange(event, "background")}
                    />
                  </span>
                </label>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.accent")}</label>
                  <div className="flex flex-wrap gap-3">
                    {(form.theme.mode === "solid"
                      ? solidPresets
                      : form.theme.mode === "image"
                        ? overlayPresets
                        : gradientPresets
                    ).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            theme: {
                              ...current.theme,
                              value: preset
                            }
                          }))
                        }
                        className="h-12 w-12 rounded-2xl border border-white/15 transition hover:scale-105"
                        style={{ background: preset }}
                      />
                    ))}
                    {accentPresets.map((accentValue) => (
                      <button
                        key={`accent-${accentValue}`}
                        type="button"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            theme: {
                              ...current.theme,
                              accent: accentValue
                            }
                          }))
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15"
                        style={{ background: accentValue }}
                      >
                        {form.theme.accent === accentValue ? <span className="h-3 w-3 rounded-full bg-black/80" /> : null}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-neon backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.links")}</p>
                  <h2 className="mt-2 text-xl font-semibold text-white">Stack the links you want people to hit first.</h2>
                </div>
                <button
                  type="button"
                  onClick={addLink}
                  disabled={form.links.length >= MAX_LINKS}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/25 px-4 py-2 text-sm text-white/75 transition hover:border-cyan-300/35 hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                  {t("dashboard.addLink")}
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {form.links.map((link, index) => (
                  <div key={link.id} className="grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 md:grid-cols-[0.9fr,1.1fr,auto]">
                    <input
                      value={link.title}
                      onChange={(event) => setLink(index, "title", event.target.value)}
                      placeholder={t("dashboard.titleField")}
                      className="rounded-xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300/40"
                    />
                    <input
                      value={link.url}
                      onChange={(event) => setLink(index, "url", event.target.value)}
                      placeholder="https://"
                      className="rounded-xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none transition focus:border-cyan-300/40"
                    />
                    <button
                      type="button"
                      onClick={() => removeLink(index)}
                      className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white/65 transition hover:border-rose-300/35 hover:text-rose-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {error ? (
              <div className="rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            ) : null}

            {status ? (
              <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-sm text-cyan-100">
                {status}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={saving || usernameState === "taken" || usernameState === "invalid" || usernameState === "reserved"}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-cyan-300/35 bg-cyan-400/15 px-5 py-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? t("common.saving") : t("common.save")}
            </button>
          </form>

          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-neon backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-white/45">{t("common.preview")}</p>
                  <h2 className="mt-2 text-xl font-semibold text-white">Direct-link profile preview</h2>
                </div>
                {form.username ? (
                  <Link
                    href={`/${form.username}`}
                    target="_blank"
                    className="rounded-full border border-white/10 bg-black/20 px-3 py-2 text-xs uppercase tracking-[0.25em] text-white/70 transition hover:border-cyan-300/35 hover:text-cyan-100"
                  >
                    Open
                  </Link>
                ) : null}
              </div>

              <div className="mt-5 overflow-hidden rounded-[2rem] border border-white/10 p-5" style={getThemeStyle(form.theme)}>
                <div className="rounded-[1.8rem] border border-white/10 bg-black/35 p-5 backdrop-blur">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 overflow-hidden rounded-[1.3rem] border border-white/10 bg-black/30">
                      {form.avatarUrl ? (
                        <img src={form.avatarUrl} alt={form.username || "avatar"} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-2xl font-bold uppercase text-white/70">
                          {(form.username || "s").slice(0, 1)}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-[family-name:var(--font-display)] text-2xl uppercase tracking-[0.12em]">
                        {form.username || "your-name"}
                      </p>
                      <p className="max-w-sm text-sm text-white/70">
                        {form.bio || "Your page description will show here."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-3 text-sm text-white/60">
                    <Palette className="h-4 w-4 text-cyan-100" />
                    {form.theme.mode === "image" ? "Image background page" : "Color-based page theme"}
                  </div>

                  <div className="mt-5 grid gap-3">
                    {form.links.filter((link) => link.title && link.url).length > 0 ? (
                      form.links
                        .filter((link) => link.title && link.url)
                        .map((link) => (
                          <div key={link.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80">
                            {link.title}
                          </div>
                        ))
                    ) : (
                      <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 px-4 py-5 text-sm text-white/45">
                        Your direct-link buttons will stack here.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-neon backdrop-blur">
              <p className="text-xs uppercase tracking-[0.3em] text-white/45">{t("dashboard.publicPage")}</p>
              <p className="mt-3 break-all text-sm text-white/75">{previewUrl || t("dashboard.missingUsername")}</p>
              <div className="mt-4 flex items-center gap-3 text-sm text-white/60">
                <Eye className="h-4 w-4 text-cyan-100" />
                {initialProfile.viewCount} public views recorded
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
