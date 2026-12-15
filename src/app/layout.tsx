import type { Metadata, Viewport } from "next";
import { DM_Mono, Instrument_Serif, Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F6F4EF",
};

const serifFont = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const sansFont = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const monoFont = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "MASTER AI — Learn Anything. Master Everything.",
  description:
    "Universal AI-powered learning, skill-mastery, friendly mature male voice tutoring, and examination-preparation platform spanning School, UG, PG, and Ph.D programs.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MASTER AI",
  },
  icons: {
    icon: "/ai-tutor-logo.png",
    apple: "/ai-tutor-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-palette="editorial-studio"
      className={`${serifFont.variable} ${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
