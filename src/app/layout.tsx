import Pwa from "./components/Pwa";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = { themeColor: "#ffffff" };

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "BriefCheck", statusBarStyle: "default" },
  icons: { apple: "/briefcheck-apple.png", icon: "/briefcheck-192.png" },
  title: "BriefCheck",
  description: "Your brand chats, turned into a deal ledger.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Pwa />
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
