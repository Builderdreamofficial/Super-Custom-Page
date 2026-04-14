import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { updateUserProfile } from "@/lib/data/profiles";
import { verifyRequestSession } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  const session = await verifyRequestSession(request);

  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const input = await request.json();
    const profile = await updateUserProfile(session.uid, input);
    return NextResponse.json({ profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update profile.";
    const status =
      message === "username-taken" || message === "reserved-username"
        ? 409
        : message === "invalid-username"
          ? 400
          : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
