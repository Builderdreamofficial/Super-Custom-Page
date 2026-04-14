import type { CSSProperties } from "react";

import { DEFAULT_THEME } from "@/lib/types";
import type { Locale, UserTheme } from "@/lib/types";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function getThemeStyle(theme: UserTheme): CSSProperties {
  if (theme.mode === "image" && theme.imageUrl) {
    return {
      backgroundImage: `${theme.value || DEFAULT_THEME.value}, url("${theme.imageUrl}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat"
    };
  }

  if (theme.mode === "solid") {
    return { background: theme.value };
  }

  return { backgroundImage: theme.value };
}

export function getAccentShadow(accent: string) {
  return `0 0 0 1px ${accent}33, 0 20px 70px ${accent}22`;
}

export function getPublicProfileUrl(username: string) {
  if (!username) {
    return "";
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return new URL(`/${username}`, baseUrl).toString();
}

export function normalizeLocale(value?: string | null): Locale {
  if (!value) {
    return "en";
  }

  return value.toLowerCase().startsWith("fr") ? "fr" : "en";
}
