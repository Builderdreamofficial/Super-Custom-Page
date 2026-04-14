import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProfileShowcase } from "@/components/profile-showcase";
import { getPublicProfileByUsername } from "@/lib/data/profiles";

interface ProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublicProfileByUsername(username);

  if (!profile) {
    return {
      title: "Page not found",
      description: "This direct-link page does not exist."
    };
  }

  return {
    title: `@${profile.username}`,
    description: profile.bio || `Open @${profile.username}'s page on Super-Custom-Page.`,
    alternates: {
      canonical: `/${profile.username}`
    },
    robots: {
      index: false,
      follow: false
    },
    openGraph: {
      title: `@${profile.username}`,
      description: profile.bio || `Open @${profile.username}'s page on Super-Custom-Page.`,
      type: "profile"
    },
    twitter: {
      card: "summary_large_image",
      title: `@${profile.username}`,
      description: profile.bio || `Open @${profile.username}'s page on Super-Custom-Page.`
    }
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  const profile = await getPublicProfileByUsername(username);

  if (!profile) {
    notFound();
  }

  return <ProfileShowcase profile={profile} />;
}
