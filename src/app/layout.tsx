import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "IZIFacture — Facturation simple pour entrepreneurs",
    template: "%s | IZIFacture",
  },
  description:
    "Créez, envoyez et suivez vos factures en FCFA avec TVA automatique et suivi des paiements.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="font-sans bg-surface-muted text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
