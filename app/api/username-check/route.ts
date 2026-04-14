import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { verifyRequestSession } from "@/lib/auth/session";
import { checkUsernameAvailability } from "@/lib/data/profiles";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const username = url.searchParams.get("username") || "";
  const session = await verifyRequestSession(request);
  const result = await checkUsernameAvailability(username, session?.uid);

  return NextResponse.json(result);
}
