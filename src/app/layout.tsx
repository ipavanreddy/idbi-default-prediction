import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppNav } from "@/components/AppNav";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Guardian AI — Retail Default Prevention",
  description:
    "Early Warning System that predicts retail loan default 12 months ahead and recommends proactive interventions — income-boost ideas and government schemes. IDBI Innovate 2026, Track 4.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-background font-sans text-text-primary antialiased">
        <div className="flex min-h-screen">
          <AppNav />
          <main className="min-w-0 flex-1 bg-grid">
            <div className="mx-auto max-w-[1400px] px-8 py-8">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
