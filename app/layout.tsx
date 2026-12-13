import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import { THEME_BOOT } from "@/lib/theme";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = localFont({
  src: "./fonts/inter-tight-latin.woff2",
  variable: "--font-sans",
  weight: "300 600",
  display: "swap",
});

const mono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  variable: "--font-mono",
  weight: "400 500",
  display: "swap",
});

const title = "Grok Tracker — suivi des versions";
const description = "Suivi des sorties des modèles Grok de xAI.";

const ogImage = {
  url: `${SITE_URL}/og/default.png`,
  width: 1200,
  height: 630,
  alt: "Grok Tracker — Grok 4.8, pas encore sorti",
  type: "image/png",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: "Grok Tracker",
    locale: "fr_FR",
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage.url],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="fr" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#f3f1ec" id="themeColor" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
