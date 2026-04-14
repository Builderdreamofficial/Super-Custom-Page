import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { AuthForm } from "@/components/auth-form";
import { LanguageToggle } from "@/components/language-toggle";
import { getOptionalSession } from "@/lib/auth/session";
import { getDictionary, resolveLocale } from "@/lib/i18n/messages";

interface LoginPageProps {
  searchParams?: Promise<{
    next?: string;
    mode?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getOptionalSession();

  if (session) {
    redirect("/dashboard");
  }

  const params = searchParams ? await searchParams : {};
  const cookieStore = await cookies();
  const locale = resolveLocale(cookieStore.get("locale")?.value);
  const dictionary = getDictionary(locale);
  const mode = params?.mode === "signup" ? "signup" : "login";

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink px-4 py-8 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.16),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(190,242,100,0.12),transparent_28%)]" />
      <div className="pointer-events-none absolute inset-0 bg-grid bg-[size:48px_48px] opacity-10" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col justify-center gap-8">
        <div className="flex justify-end">
          <LanguageToggle />
        </div>

        <div className="grid gap-8 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-neon backdrop-blur md:p-10 lg:grid-cols-[0.95fr,1.05fr]">
          <div className="rounded-[1.8rem] border border-white/10 bg-slate-950/60 p-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/10 px-4 py-2 text-xs uppercase tracking-[0.35em] text-cyan-100/90">
              super-custom-page
            </div>
            <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl uppercase tracking-[0.12em] md:text-5xl">
              {dictionary.login.title}
            </h1>
            <p className="mt-5 max-w-xl text-white/65">{dictionary.login.description}</p>
          </div>

          <AuthForm nextUrl={params?.next || "/dashboard"} initialMode={mode} />
        </div>
      </div>
    </main>
  );
}
