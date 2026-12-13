import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  Instrument_Sans,
  Open_Sans,
  Roboto,
} from "next/font/google";
import type { CSSProperties } from "react";

import { Providers } from "@/components/ui/Providers";
import { getCachedSiteSettings } from "@/lib/settings/repository";
import "./globals.css";

const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  preload: false,
  display: "swap",
});

const sansFont = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  preload: false,
  display: "swap",
});

const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  preload: false,
  display: "swap",
});

const monographHeadFont = Roboto({
  subsets: ["latin"],
  weight: "variable",
  preload: false,
  variable: "--font-monograph-head",
  display: "swap",
});

const monographBodyFont = Open_Sans({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  preload: false,
  variable: "--font-monograph-body",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  return {
    ...(settings.faviconUrl ? {icons:{icon:settings.faviconUrl,apple:settings.faviconUrl}} : {}),
    title: settings.seoTitle,
    description: settings.seoDescription,
    keywords: settings.keywords,
    authors: [{ name: "Tang Wai Kit" }],
    other: settings.metaTags,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getCachedSiteSettings();
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable} ${monographHeadFont.variable} ${monographBodyFont.variable}`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      style={{ "--theme-accent": settings.themeAccent } as CSSProperties}
    >
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
