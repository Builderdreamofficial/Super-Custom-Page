import type { Metadata } from "next";
import { redirect } from "next/navigation";

interface ProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `@${username}`,
    description: "Redirecting to the new direct-link page."
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  redirect(`/${username}`);
}
