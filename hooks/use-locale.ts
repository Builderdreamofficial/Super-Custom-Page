"use client";

import { useContext } from "react";

import { I18nContext } from "@/components/i18n-provider";

export function useLocale() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useLocale must be used inside I18nProvider.");
  }

  return context;
}

