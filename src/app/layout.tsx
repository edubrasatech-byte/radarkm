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

export const metadata: Metadata = {
  title: "RadarKM — Copiloto Tático Grande Florianópolis",
  description:
    "SaaS copiloto em tempo real para motoristas Uber e 99: cálculo líquido adaptativo, mapa de microzonas, Rodoviária Rita Maria, Aeroporto FLN e eventos.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "RadarKM",
  },
};

export const viewport: Viewport = {
  themeColor: "#05070a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full`}
    >
      <body className="min-h-full bg-[#05070a] text-[#f3f6fb] selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
