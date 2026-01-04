import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#06b6d4',
};

export const metadata: Metadata = {
  title: "Creatix YT",
  description: "Smart Creator Tools - YouTube analytics and optimization suite",
  verification: {
    google: "tX6T86y0oQM8CmWYapjnDT_xsGxHoFTQxPvF0TwCILw",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}

// Re-export the font variables for use in [locale]/layout.tsx
export { geistSans, geistMono };
