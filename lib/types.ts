export type Locale = "en" | "fr";
export type ThemeMode = "solid" | "gradient" | "image";

export interface ProfileLink {
  id: string;
  title: string;
  url: string;
}

export interface UserTheme {
  mode: ThemeMode;
  value: string;
  accent: string;
  imageUrl: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  providerPhotoURL: string;
  username: string;
  usernameNormalized: string;
  bio: string;
  avatarUrl: string;
  links: ProfileLink[];
  musicUrl: string;
  musicPath: string;
  theme: UserTheme;
  locale: Locale;
  viewCount: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SessionUser {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
}

export interface UsernameAvailability {
  available: boolean;
  reason?: string;
}

export interface UpdateProfileInput {
  username: string;
  bio: string;
  avatarUrl: string;
  links: ProfileLink[];
  musicUrl: string;
  musicPath: string;
  theme: UserTheme;
  locale: Locale;
}

export const DEFAULT_THEME: UserTheme = {
  mode: "gradient",
  value: "linear-gradient(135deg, #050816 0%, #0b1120 50%, #102a43 100%)",
  accent: "#22d3ee",
  imageUrl: ""
};

export const DEFAULT_LOCALE: Locale = "en";
export const MAX_LINKS = 8;
