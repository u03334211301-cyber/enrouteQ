import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { themeInitScript } from "@/lib/theme-script";

// One font family for the whole site: Inter (variable weights 100–900, latin subset, SIL OFL).
// Self-hosted so dev and builds don't depend on reaching Google Fonts.
const inter = localFont({
  src: "./fonts/InterVariable-latin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "enrouteQ: electric depots and battery sites, designed, built and operated",
  description:
    "We design, build and operate electric depots and battery sites. Proven in our own operation first. Live in Sweden & Estonia.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F7F9" },
    { media: "(prefers-color-scheme: dark)", color: "#14110D" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} antialiased`}
    >
      <body className="min-h-full">
        {/* sets <html data-theme> before first paint (no flash of the wrong theme) */}
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
