"use client";

import { cn } from "@/lib/utils";
import { useLocale } from "@/hooks/use-locale";

const locales = [
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" }
] as const;

export function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur">
      <span className="px-3 text-xs uppercase tracking-[0.35em] text-white/50">{t("common.language")}</span>
      {locales.map((entry) => (
        <button
          key={entry.code}
          type="button"
          onClick={() => setLocale(entry.code)}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold tracking-[0.3em] transition",
            locale === entry.code
              ? "bg-cyan-400 text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.45)]"
              : "text-white/70 hover:bg-white/10 hover:text-white"
          )}
        >
          {entry.label}
        </button>
      ))}
    </div>
  );
}

