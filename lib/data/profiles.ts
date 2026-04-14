import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { unstable_noStore as noStore } from "next/cache";

import { DEFAULT_LOCALE, DEFAULT_THEME, MAX_LINKS } from "@/lib/types";
import type { Locale, ProfileLink, UpdateProfileInput, UserProfile, UserTheme } from "@/lib/types";
import { getAdminDb } from "@/lib/firebase/admin";

const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9._-]{1,22}[a-z0-9])$/;
const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}){1,2}$/;
const RGB_COLOR_REGEX = /^(rgb|rgba|hsl|hsla)\([^)]+\)$/i;
const GRADIENT_REGEX = /^(linear-gradient|radial-gradient)\(.+\)$/i;
const RESERVED_USERNAMES = new Set([
  "api",
  "app",
  "dashboard",
  "login",
  "logout",
  "register",
  "signup",
  "settings",
  "super-custom-page",
  "u",
  "www"
]);

interface RawProfileData {
  uid?: string;
  email?: string;
  displayName?: string;
  providerPhotoURL?: string;
  username?: string;
  usernameNormalized?: string;
  bio?: string;
  avatarUrl?: string;
  links?: ProfileLink[];
  musicUrl?: string;
  musicPath?: string;
  theme?: UserTheme;
  locale?: Locale;
  viewCount?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

function timestampToISOString(value?: Timestamp | null) {
  return value ? value.toDate().toISOString() : null;
}

function isValidUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidSolidColor(value: string) {
  return HEX_COLOR_REGEX.test(value) || RGB_COLOR_REGEX.test(value);
}

function isValidBackgroundValue(value: string) {
  return isValidSolidColor(value) || GRADIENT_REGEX.test(value);
}

function createDefaultProfile(uid: string, email = "", displayName = "", providerPhotoURL = "", locale: Locale = DEFAULT_LOCALE) {
  return {
    uid,
    email,
    displayName,
    providerPhotoURL,
    username: "",
    usernameNormalized: "",
    bio: "",
    avatarUrl: "",
    links: [],
    musicUrl: "",
    musicPath: "",
    theme: DEFAULT_THEME,
    locale,
    viewCount: 0,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  };
}

export function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

export function isReservedUsername(username: string) {
  return RESERVED_USERNAMES.has(normalizeUsername(username));
}

function validateUsernameFormat(username: string) {
  return USERNAME_REGEX.test(normalizeUsername(username));
}

export function validateUsername(username: string) {
  const normalized = normalizeUsername(username);
  return validateUsernameFormat(normalized) && !isReservedUsername(normalized);
}

export function sanitizeLinks(links: unknown) {
  if (!Array.isArray(links)) {
    return [] as ProfileLink[];
  }

  return links
    .slice(0, MAX_LINKS)
    .map((link, index) => {
      const title = typeof link?.title === "string" ? link.title.trim() : "";
      const url = typeof link?.url === "string" ? link.url.trim() : "";
      const id = typeof link?.id === "string" && link.id ? link.id : `link-${index + 1}-${crypto.randomUUID()}`;

      if (!title || !url || !isValidUrl(url)) {
        return null;
      }

      return { id, title: title.slice(0, 40), url: url.slice(0, 400) };
    })
    .filter((link): link is ProfileLink => Boolean(link));
}

export function sanitizeTheme(theme: unknown) {
  if (!theme || typeof theme !== "object") {
    return DEFAULT_THEME;
  }

  const candidate = theme as Partial<UserTheme>;
  const requestedMode = candidate.mode === "solid" || candidate.mode === "image" ? candidate.mode : "gradient";
  const value = typeof candidate.value === "string" ? candidate.value.trim() : DEFAULT_THEME.value;
  const accent = typeof candidate.accent === "string" ? candidate.accent.trim() : DEFAULT_THEME.accent;
  const imageUrl = typeof candidate.imageUrl === "string" ? candidate.imageUrl.trim() : "";
  const safeImageUrl = isValidUrl(imageUrl) ? imageUrl : "";
  const mode = requestedMode === "image" && safeImageUrl ? "image" : requestedMode;

  const safeValue =
    mode === "solid"
      ? isValidSolidColor(value)
        ? value
        : DEFAULT_THEME.accent
      : isValidBackgroundValue(value) && value.length <= 220
        ? value
        : DEFAULT_THEME.value;

  const safeAccent = isValidSolidColor(accent) ? accent : DEFAULT_THEME.accent;

  return {
    mode,
    value: safeValue,
    accent: safeAccent,
    imageUrl: safeImageUrl
  } satisfies UserTheme;
}

function serializeProfile(data: RawProfileData): UserProfile {
  return {
    uid: data.uid || "",
    email: data.email || "",
    displayName: data.displayName || "",
    providerPhotoURL: data.providerPhotoURL || "",
    username: data.username || "",
    usernameNormalized: data.usernameNormalized || "",
    bio: data.bio || "",
    avatarUrl: data.avatarUrl || "",
    links: Array.isArray(data.links) ? data.links : [],
    musicUrl: data.musicUrl || "",
    musicPath: data.musicPath || "",
    theme: data.theme || DEFAULT_THEME,
    locale: data.locale || DEFAULT_LOCALE,
    viewCount: typeof data.viewCount === "number" ? data.viewCount : 0,
    createdAt: timestampToISOString(data.createdAt),
    updatedAt: timestampToISOString(data.updatedAt)
  };
}

async function getUserUidByUsername(username: string) {
  const db = getAdminDb();
  const normalized = normalizeUsername(username);

  if (!validateUsernameFormat(normalized) || isReservedUsername(normalized)) {
    return null;
  }

  const usernameSnap = await db.collection("usernames").doc(normalized).get();
  return (usernameSnap.data()?.uid as string | undefined) || null;
}

export async function createOrSyncUserProfile({
  uid,
  email,
  displayName,
  providerPhotoURL,
  locale
}: {
  uid: string;
  email?: string;
  displayName?: string;
  providerPhotoURL?: string;
  locale?: Locale;
}) {
  const db = getAdminDb();
  const userRef = db.collection("users").doc(uid);
  const userSnap = await userRef.get();

  if (!userSnap.exists) {
    await userRef.set(createDefaultProfile(uid, email, displayName, providerPhotoURL, locale));
    return;
  }

  const existing = userSnap.data() as RawProfileData;

  await userRef.set(
    {
      email: email || existing.email || "",
      displayName: displayName || existing.displayName || "",
      providerPhotoURL: providerPhotoURL || existing.providerPhotoURL || "",
      locale: locale || existing.locale || DEFAULT_LOCALE,
      updatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );
}

export async function getUserProfileByUid(uid: string) {
  noStore();
  const db = getAdminDb();
  const snap = await db.collection("users").doc(uid).get();

  if (!snap.exists) {
    return null;
  }

  return serializeProfile(snap.data() as RawProfileData);
}

export async function getPublicProfileByUsername(username: string) {
  noStore();
  const uid = await getUserUidByUsername(username);

  if (!uid) {
    return null;
  }

  return getUserProfileByUid(uid);
}

export async function checkUsernameAvailability(username: string, currentUid?: string) {
  const normalized = normalizeUsername(username);

  if (!validateUsernameFormat(normalized)) {
    return {
      available: false,
      reason: "invalid"
    };
  }

  if (isReservedUsername(normalized)) {
    return {
      available: false,
      reason: "reserved"
    };
  }

  const db = getAdminDb();
  const snap = await db.collection("usernames").doc(normalized).get();

  if (!snap.exists) {
    return { available: true };
  }

  if (snap.data()?.uid === currentUid) {
    return { available: true };
  }

  return {
    available: false,
    reason: "taken"
  };
}

export async function updateUserProfile(uid: string, input: UpdateProfileInput) {
  const db = getAdminDb();
  const username = normalizeUsername(input.username);
  const bio = input.bio.trim().slice(0, 240);
  const avatarUrl = input.avatarUrl.trim();
  const musicUrl = input.musicUrl.trim();
  const musicPath = input.musicPath.trim();
  const locale = input.locale === "fr" ? "fr" : "en";
  const links = sanitizeLinks(input.links);
  const theme = sanitizeTheme(input.theme);

  if (!validateUsernameFormat(username)) {
    throw new Error("invalid-username");
  }

  if (isReservedUsername(username)) {
    throw new Error("reserved-username");
  }

  const availability = await checkUsernameAvailability(username, uid);

  if (!availability.available) {
    throw new Error(availability.reason === "reserved" ? "reserved-username" : "username-taken");
  }

  const userRef = db.collection("users").doc(uid);
  const usernameRef = db.collection("usernames").doc(username);

  await db.runTransaction(async (transaction) => {
    const userSnap = await transaction.get(userRef);

    if (!userSnap.exists) {
      throw new Error("user-not-found");
    }

    const currentProfile = userSnap.data() as RawProfileData;
    const currentUsername = currentProfile.usernameNormalized || "";

    const usernameSnap = await transaction.get(usernameRef);

    if (usernameSnap.exists && usernameSnap.data()?.uid !== uid) {
      throw new Error("username-taken");
    }

    if (currentUsername && currentUsername !== username) {
      transaction.delete(db.collection("usernames").doc(currentUsername));
    }

    transaction.set(usernameRef, {
      uid,
      username,
      updatedAt: FieldValue.serverTimestamp()
    });

    transaction.set(
      userRef,
      {
        uid,
        username,
        usernameNormalized: username,
        bio,
        avatarUrl,
        links,
        musicUrl,
        musicPath,
        theme,
        locale,
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );
  });

  return getUserProfileByUid(uid);
}

export async function incrementProfileView(username: string) {
  const uid = await getUserUidByUsername(username);

  if (!uid) {
    return null;
  }

  const db = getAdminDb();
  const userRef = db.collection("users").doc(uid);

  await userRef.set(
    {
      viewCount: FieldValue.increment(1)
    },
    { merge: true }
  );

  const snap = await userRef.get();
  return (snap.data()?.viewCount as number | undefined) ?? 0;
}
