import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { CookieNotice } from "@/components/ui/CookieNotice";
import { BackToTop } from "@/components/ui/BackToTop";
import { getSiteUrl } from "@/lib/utils";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "IRON REP FITNESS — Build Your Strongest Self",
    template: "%s | IRON REP FITNESS",
  },
  description:
    "Premium international strength training, bodybuilding, personal coaching, and transformation club. Join Iron Rep Fitness today.",
  keywords: [
    "Iron Rep Fitness",
    "premium gym",
    "strength training",
    "bodybuilding",
    "personal training",
    "HIIT classes",
    "Bengaluru gym",
  ],
  openGraph: {
    title: "IRON REP FITNESS — Build Your Strongest Self",
    description:
      "Your journey. Your discipline. Your transformation. Everything starts with one decision.",
    type: "website",
    siteName: "IRON REP FITNESS",
    images: [{ url: "/images/hero-athlete.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "IRON REP FITNESS — Build Your Strongest Self",
    description:
      "Premium strength, conditioning, and personal coaching membership club.",
    images: ["/images/hero-athlete.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#070709",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-obsidian font-sans text-[#F5F7FA] antialiased">
        <ToastProvider>
          {children}
          <BackToTop />
          <CookieNotice />
        </ToastProvider>
      </body>
    </html>
  );
}
