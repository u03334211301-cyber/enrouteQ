import type { Metadata, Viewport } from "next";
import { Geist, IBM_Plex_Mono, Inter, Newsreader, Outfit } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"], weight: ["300", "400", "500"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });
// Light editorial serif for the hero headline (variable, with optical sizes).
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], axes: ["opsz"], display: "swap" });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["600"] });

export const metadata: Metadata = {
  title: "enrouteQ: electric depots and battery sites, designed, built and operated",
  description:
    "We design, build and operate electric depots and battery sites. Proven in our own operation first. Live in Sweden & Estonia.",
};

export const viewport: Viewport = {
  themeColor: "#0F151C",
  // lets the hero CTA respect env(safe-area-inset-*) on notched phones
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${plexMono.variable} ${outfit.variable} ${newsreader.variable} antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
