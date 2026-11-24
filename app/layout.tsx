import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { ServiceWorkerRegistration } from "@/components/layout/service-worker-registration";
import { ThemeScript } from "@/components/layout/theme-script";
import { Toaster } from "@/components/ui/toast";
import { brandColors } from "@/lib/brand";
import "./globals.css";

// Satoshi is self-hosted from Fontshare (free licence in app/fonts). One
// variable file covers every weight, which keeps the download small on prepaid
// data, and it ships tabular figures for columns of shillings.
const satoshi = localFont({
  variable: "--font-satoshi",
  display: "swap",
  src: [
    { path: "./fonts/Satoshi-Variable.woff2", weight: "300 900", style: "normal" },
    { path: "./fonts/Satoshi-VariableItalic.woff2", weight: "300 900", style: "italic" },
  ],
});

// Only for strings people read character by character: M-Pesa confirmation
// codes, account numbers, references. Not preloaded since few screens use it.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "Carols", template: "%s | Carols" },
  description: "Rent, tenants and repairs for Kenyan landlords.",
  applicationName: "Carols",
  appleWebApp: { capable: true, title: "Carols", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: brandColors.forest,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-KE"
      className={`${satoshi.variable} ${jetbrainsMono.variable} h-full antialiased`}
      // ThemeScript adds the dark class before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full">
        <Toaster>{children}</Toaster>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
