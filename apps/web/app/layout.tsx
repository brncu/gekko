import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { themes, toCssVars } from "@gekko/tokens";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Gekko",
  description: "Organize sua vida. Construa seu futuro.",
};

// Tema segue o sistema por padrão; a escolha manual (Configurações) vem com user_preferences.
const themeCss = `:root{${toCssVars(themes.light)}}
@media (prefers-color-scheme: dark){:root{${toCssVars(themes.dark)}}}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <style>{themeCss}</style>
      </head>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
