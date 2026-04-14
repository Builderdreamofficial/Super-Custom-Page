import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { Orbitron, Space_Grotesk } from "next/font/google";

import "@/app/globals.css";
import { AuthProvider } from "@/components/auth-provider";
import { I18nProvider } from "@/components/i18n-provider";
import { resolveLocale } from "@/lib/i18n/messages";

const displayFont = Orbitron({
  subsets: ["latin"],
  variable: "--font-display"
});

const bodyFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body"
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Super-Custom-Page",
    template: "%s | Super-Custom-Page"
  },
  description: "Build private direct-link profile pages with custom backgrounds, music, and locked owner editing.",
  openGraph: {
    title: "Super-Custom-Page",
    description: "Create a direct-link profile with custom media, music, and a private owner dashboard.",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Super-Custom-Page",
    description: "Create a direct-link profile with custom media, music, and a private owner dashboard."
  },
  robots: {
    index: true,
    follow: true
  }
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const initialLocale = resolveLocale(cookieStore.get("locale")?.value || headerStore.get("accept-language"));

  return (
    <html lang={initialLocale} suppressHydrationWarning>
      <body className={`${displayFont.variable} ${bodyFont.variable} bg-ink font-[family-name:var(--font-body)] text-white antialiased`}>
        <AuthProvider>
          <I18nProvider initialLocale={initialLocale}>{children}</I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
