import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import PageHero from "@/components/PageHero";
import { CalendarIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/Icons";
import { site, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez le Cabinet M Conseils à Cotonou (Fidjrossè) : WhatsApp, téléphone ou formulaire. Réponse rapide pour vos besoins juridiques et immobiliers au Bénin.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact | Cabinet M Conseils",
    description: "Écrivez-nous : notre équipe vous répond rapidement, sans engagement.",
    url: "/contact",
  },
};

export default function ContactPage() {
  const channels = [
    {
      icon: WhatsAppIcon,
      label: "WhatsApp",
      value: site.whatsappDisplay,
      href: waLink("Bonjour Cabinet M Conseils, je souhaite obtenir des renseignements."),
      external: true,
      tone: "bg-whatsapp",
    },
    {
      icon: PhoneIcon,
      label: "Téléphone / Bureau",
      value: site.phoneDisplay,
      href: site.phoneHref,
      external: false,
      tone: "bg-brand-gradient",
    },
    {
      icon: PinIcon,
      label: "Adresse",
      value: site.address,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Commissariat Adjaha Fidjrossè Cotonou")}`,
      external: true,
      tone: "bg-dark",
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Parlons de votre *dossier.*"
        intro="Une question, un contrat à sécuriser, un logement à louer ou un bien à acheter ? Décrivez-nous votre besoin, nous revenons vers vous rapidement."
      />
      <section className="pb-8">
        <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <ul className="space-y-4" data-stagger>
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  target={c.external ? "_blank" : undefined}
                  rel={c.external ? "noopener noreferrer" : undefined}
                  className="spotlight card group flex items-center gap-4 p-5 transition duration-300 hover:-translate-y-1 hover:shadow-raise"
                >
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-white ${c.tone}`}>
                    <c.icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold uppercase tracking-[0.18em] text-brand-light">{c.label}</span>
                    <span className="mt-0.5 block font-semibold text-ink">{c.value}</span>
                  </span>
                </a>
              </li>
            ))}
            <li className="card flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-gradient text-white">
                <CalendarIcon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase tracking-[0.18em] text-brand-light">Horaires</span>
                <span className="mt-0.5 block font-semibold text-ink">{site.hoursDisplay}</span>
              </span>
            </li>
            <li className="rounded-lg bg-brand/[0.06] p-5 text-sm text-ink-dim">
              Pour une visite de logement, précisez dans votre message le bien qui vous intéresse et vos
              disponibilités.
            </li>
          </ul>

          <div data-reveal="up">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
