import en from "@/messages/app-en.json";
import fr from "@/messages/app-fr.json";

import type { Locale } from "@/lib/types";
import { normalizeLocale } from "@/lib/utils";

export const dictionaries = {
  en,
  fr
} as const;

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? dictionaries.en;
}

export function resolveLocale(input?: string | null) {
  return normalizeLocale(input);
}
