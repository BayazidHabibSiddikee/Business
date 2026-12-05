import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  themeColor: "#09090b",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Sword Hall — Tools for a More Peaceful World",
  description:
    "A hall for tools, ideas, and people determined to make things better. Built with curiosity, responsibility, and a purpose of peace.",
  openGraph: {
    title: "Sword Hall — Tools for a More Peaceful World",
    description:
      "A hall for tools, ideas, and people determined to make things better. Built with curiosity, responsibility, and a purpose of peace.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${bricolage.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} antialiased bg-[#09090b] text-zinc-100 selection:bg-amber-500/25 selection:text-amber-100`}
      >
        {children}
      </body>
    </html>
  );
}
