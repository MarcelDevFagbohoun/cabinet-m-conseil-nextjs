import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ServiceTabs from "@/components/ServiceTabs";

export const metadata: Metadata = {
  title: "Nos services juridiques et immobiliers",
  description:
    "Rédaction de contrats, recouvrement de créances, conseil juridique, vente et gestion de biens immobiliers, veille juridique : découvrez les cinq expertises du Cabinet M Conseils.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Nos services | Cabinet M Conseils",
    description:
      "Cinq expertises au service de votre sécurité juridique : contrats, recouvrement, conseil, immobilier, information juridique.",
    url: "/services",
  },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Nos services"
        title="Choisissez un service, nous vous répondons *directement.*"
        intro="Sélectionnez l'expertise qui correspond à votre besoin pour en découvrir le détail, puis contactez-nous en un clic : le message WhatsApp se prépare automatiquement."
      />
      <section className="pb-8">
        <div className="container-x">
          <ServiceTabs />
        </div>
      </section>
    </>
  );
}
