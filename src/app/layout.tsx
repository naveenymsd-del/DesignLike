import type { Metadata, Viewport } from "next";
import { Anton, Fraunces, Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { site } from "@/config/site";
import "./globals.css";

/** Geist for every interface and display word; Geist Mono for code only. */
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

/** Anton, self-hosted for library previews that use the poster face (the CSP blocks Google Fonts). Not preloaded: it only downloads on pages that use it. */
const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

/** Fraunces, self-hosted for library previews that need a display serif (Text morph). Variable, not preloaded. */
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  // Site-wide share fields only. Title/description are left to each page (crawlers fall back to
  // <title> and the meta description), so a page's share card never shows the home page's text.
  openGraph: { type: "website", siteName: site.name },
  twitter: { card: "summary_large_image" },
  // No root canonical: pages set their own. A root `canonical: "/"` would be inherited by
  // every page that doesn't, marking it a duplicate of the home page.
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${anton.variable} ${fraunces.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
