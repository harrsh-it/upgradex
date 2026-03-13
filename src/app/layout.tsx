import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { TrackProvider } from "@/context/TrackContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Upgradex",
  description: "Track your 6 months career transition into tech.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#F8F3E1] text-[#41431B] min-h-screen flex flex-col text-lg font-semibold`}
      >
        <TrackProvider>
          <Navbar />
          <main className="flex-1 pt-16">
            {children}
          </main>
        </TrackProvider>
      </body>
    </html>
  );
}
