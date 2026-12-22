import type { Metadata } from "next";
import { LandingPageClient } from "@/components/marketing/LandingPageClient";

export const metadata: Metadata = {
  title: "IZIFacture — La facturation simple et moderne en FCFA",
  description:
    "Fini les factures bricolées sur Word et Excel. Créez vos factures PDF en FCFA avec TVA à 18% automatique, suivi des paiements et gestion clients.",
};

export default function MarketingPage() {
  return <LandingPageClient />;
}
