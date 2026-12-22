import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://izi-facture-six.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "IZIFacture — La facturation simple et moderne en FCFA",
    template: "%s | IZIFacture",
  },
  description:
    "Créez des factures professionnelles en FCFA avec TVA à 18% calculée automatiquement, suivez vos paiements et gérez vos clients depuis une seule interface.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    siteName: "IZIFacture",
    title: "IZIFacture — La facturation simple et moderne en FCFA",
    description:
      "Fini les factures bricolées sur Word et Excel. Factures PDF en FCFA, TVA 18% automatique et suivi des encaissements.",
  },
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
