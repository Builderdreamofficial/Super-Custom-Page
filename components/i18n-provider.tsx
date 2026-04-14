"use client";

import { createContext, useEffect, useState } from "react";

import { getDictionary, resolveLocale } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/types";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (path: string) => string;
}

export const I18nContext = createContext<I18nContextValue | null>(null);

function lookup(dictionary: Record<string, unknown>, path: string) {
  return path.split(".").reduce<unknown>((value, segment) => {
    if (!value || typeof value !== "object") {
      return path;
    }

    return (value as Record<string, unknown>)[segment];
  }, dictionary);
}

export function I18nProvider({
  children,
  initialLocale
}: {
  children: React.ReactNode;
  initialLocale: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const stored = window.localStorage.getItem("locale");

    if (!stored) {
      return;
    }

    const nextLocale = resolveLocale(stored);

    if (nextLocale !== locale) {
      setLocaleState(nextLocale);
      document.documentElement.lang = nextLocale;
    }
  }, [locale]);

  function setLocale(nextLocale: Locale) {
    setLocaleState(nextLocale);
    window.localStorage.setItem("locale", nextLocale);
    document.documentElement.lang = nextLocale;
    document.cookie = `locale=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
  }

  function t(path: string) {
    const value = lookup(getDictionary(locale) as Record<string, unknown>, path);
    return typeof value === "string" ? value : path;
  }

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

