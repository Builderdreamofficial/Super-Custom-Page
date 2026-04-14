"use client";

import { useState } from "react";
import { Loader2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { useRouter } from "next/navigation";

import { auth } from "@/lib/firebase/client";
import { DEFAULT_THEME } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";
import { useLocale } from "@/hooks/use-locale";

type AuthMode = "login" | "signup";

function getFriendlyAuthError(code: string) {
  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already being used.";
    case "auth/invalid-credential":
    case "auth/invalid-email":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email or password is incorrect.";
    case "auth/weak-password":
      return "Use a stronger password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait and try again.";
    default:
      return "Authentication failed. Please try again.";
  }
}

export function AuthForm({
  nextUrl = "/dashboard",
  initialMode = "login"
}: {
  nextUrl?: string;
  initialMode?: AuthMode;
}) {
  const router = useRouter();
  const { syncSessionCookie } = useAuth();
  const { t, locale } = useLocale();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submitProfile(usernameValue: string) {
    const response = await fetch("/api/profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: usernameValue,
        bio: "",
        avatarUrl: "",
        links: [],
        musicUrl: "",
        musicPath: "",
        theme: DEFAULT_THEME,
        locale
      })
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      throw new Error(data.error || "profile-init-failed");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (mode === "signup") {
        const normalizedUsername = username.trim().toLowerCase();

        if (!normalizedUsername) {
          throw new Error("Please choose a username.");
        }

        if (password.length < 6) {
          throw new Error("Your password must be at least 6 characters long.");
        }

        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }

        const availabilityResponse = await fetch(`/api/username-check?username=${encodeURIComponent(normalizedUsername)}`);
        const availability = (await availabilityResponse.json()) as { available: boolean; reason?: string };

        if (!availability.available) {
          if (availability.reason === "reserved") {
            throw new Error("That username is reserved.");
          }

          throw new Error("That username is already taken.");
        }

        const credentials = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(credentials.user, {
          displayName: normalizedUsername
        });
        await syncSessionCookie(credentials.user);

        try {
          await submitProfile(normalizedUsername);
        } catch {
          router.replace("/dashboard");
          router.refresh();
          return;
        }

        router.replace(nextUrl);
        router.refresh();
        return;
      }

      const credentials = await signInWithEmailAndPassword(auth, email.trim(), password);
      await syncSessionCookie(credentials.user);
      router.replace(nextUrl);
      router.refresh();
    } catch (authError) {
      if (authError instanceof Error) {
        if (authError.message.startsWith("auth/")) {
          setError(getFriendlyAuthError(authError.message));
        } else {
          setError(authError.message);
        }
      } else {
        setError("Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-[1.8rem] border border-white/10 bg-black/25 p-6 md:p-8">
      <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
        {(["login", "signup"] as const).map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => {
              setMode(entry);
              setError("");
            }}
            className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] transition ${
              mode === entry ? "bg-cyan-300 text-slate-950" : "text-white/60 hover:text-white"
            }`}
          >
            {entry === "login" ? t("auth.loginTab") : t("auth.signupTab")}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "signup" ? (
          <label className="block space-y-2">
            <span className="text-xs uppercase tracking-[0.3em] text-white/45">{t("auth.username")}</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
              <UserRound className="h-4 w-4 text-cyan-200" />
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value.toLowerCase())}
                placeholder="builderdream"
                className="w-full bg-transparent text-white outline-none placeholder:text-white/30"
              />
            </div>
          </label>
        ) : null}

        <label className="block space-y-2">
          <span className="text-xs uppercase tracking-[0.3em] text-white/45">{t("auth.email")}</span>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <Mail className="h-4 w-4 text-cyan-200" />
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              placeholder="you@example.com"
              className="w-full bg-transparent text-white outline-none placeholder:text-white/30"
            />
          </div>
        </label>

        <label className="block space-y-2">
          <span className="text-xs uppercase tracking-[0.3em] text-white/45">{t("auth.password")}</span>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <LockKeyhole className="h-4 w-4 text-cyan-200" />
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              placeholder="••••••••"
              className="w-full bg-transparent text-white outline-none placeholder:text-white/30"
            />
          </div>
        </label>

        {mode === "signup" ? (
          <label className="block space-y-2">
            <span className="text-xs uppercase tracking-[0.3em] text-white/45">{t("auth.confirmPassword")}</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
              <LockKeyhole className="h-4 w-4 text-cyan-200" />
              <input
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                type="password"
                placeholder="••••••••"
                className="w-full bg-transparent text-white outline-none placeholder:text-white/30"
              />
            </div>
          </label>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-cyan-300/35 bg-cyan-400/15 px-5 py-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {loading ? t("auth.working") : mode === "login" ? t("auth.loginCta") : t("auth.signupCta")}
        </button>
      </form>

      <p className="mt-4 text-sm text-white/50">
        {mode === "login" ? t("auth.loginHint") : t("auth.signupHint")}
      </p>
    </div>
  );
}
