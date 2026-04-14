import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getPublicProfileByUsername, incrementProfileView, normalizeUsername } from "@/lib/data/profiles";

const VIEW_COOKIE_MAX_AGE = 60 * 60 * 6;

function getViewCookieName(username: string) {
  return `scp-view-${username}`.slice(0, 60);
}

export async function POST(request: NextRequest) {
  const { username } = (await request.json()) as {
    username?: string;
  };

  if (!username) {
    return NextResponse.json({ error: "missing-username" }, { status: 400 });
  }

  const normalized = normalizeUsername(username);
  const cookieName = getViewCookieName(normalized);

  if (request.cookies.get(cookieName)?.value) {
    const profile = await getPublicProfileByUsername(normalized);
    return NextResponse.json({
      counted: false,
      viewCount: profile?.viewCount ?? 0
    });
  }

  const viewCount = await incrementProfileView(normalized);

  if (viewCount === null) {
    return NextResponse.json({ error: "profile-not-found" }, { status: 404 });
  }

  const response = NextResponse.json({
    counted: true,
    viewCount
  });

  response.cookies.set({
    name: cookieName,
    value: "1",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: VIEW_COOKIE_MAX_AGE,
    path: "/"
  });

  return response;
}
