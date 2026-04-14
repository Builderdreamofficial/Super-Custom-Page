import type { Metadata } from "next";

import { DashboardStudio } from "@/components/dashboard-studio";
import { requireSession } from "@/lib/auth/session";
import { createOrSyncUserProfile, getUserProfileByUid } from "@/lib/data/profiles";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage your Super-Custom-Page direct-link profile, media, and links."
};

export default async function DashboardPage() {
  const session = await requireSession();

  await createOrSyncUserProfile({
    uid: session.uid,
    email: session.email,
    displayName: session.name,
    providerPhotoURL: session.picture
  });

  const profile = await getUserProfileByUid(session.uid);

  if (!profile) {
    throw new Error("Unable to load profile.");
  }

  return (
    <DashboardStudio
      initialProfile={profile}
      sessionUser={{
        uid: session.uid,
        email: session.email,
        name: session.name,
        picture: session.picture
      }}
    />
  );
}
