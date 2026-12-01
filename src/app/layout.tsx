import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingSupport } from "@/components/layout/FloatingSupport";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "C TOPUP — Your Trusted Free Fire Diamond Store | Sri Lanka",
  description: "Buy Free Fire Diamonds instantly with your Player UID. Cheapest price in Sri Lanka, 2-second delivery, 100% secure. Weekly/Monthly Memberships, Level Up Pass. Bank Transfer. Sinhala & English.",
  keywords: ["Free Fire", "Diamonds", "Top Up", "Sri Lanka", "LKR", "Garena", "C TOPUP"],
  openGraph: {
    title: "C TOPUP — Free Fire Diamonds Sri Lanka",
    description: "Cheapest Free Fire Diamonds — instant UID top-up. LKR. Secure.",
    type: "website",
    locale: "si_LK",
  },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="si" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#05010d]">
        <LanguageProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingSupport />
        </LanguageProvider>
      </body>
    </html>
  );
}
