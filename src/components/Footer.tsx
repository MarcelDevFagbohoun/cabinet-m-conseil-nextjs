import Image from "next/image";
import Link from "next/link";
import { site, waLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-dark text-on-dark-dim">
      <div className="aurora aurora-dark" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="bg-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Appel à l'action */}
      <div className="container-x relative border-b border-white/10 py-16 sm:py-20">
        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div data-reveal="up">
            <p className="eyebrow eyebrow-dark">{site.slogan}</p>
            <h2 className="text-[34px] leading-[1.05] text-white sm:text-5xl lg:text-6xl">
              Parlons de votre <span className="text-gradient-light">projet</span> dès aujourd&apos;hui.
            </h2>
          </div>
          <div data-reveal="up" style={{ ["--d" as string]: "150ms" }} className="flex flex-wrap gap-3 lg:justify-end">
            <a
              href={waLink("Bonjour Cabinet M Conseils, je souhaite obtenir des renseignements.")}
              target="_blank"
              rel="noopener noreferrer"
             
              className="btn-whatsapp"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
            <Link href="/contact" className="btn-light">
              Nous écrire
            </Link>
          </div>
        </div>
      </div>

      <div className="container-x relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white">
              <Image src="/images/logo.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
            </span>
            <p className="font-display text-lg font-bold text-on-dark">
              Cabinet <span className="text-sky">M</span> Conseils
            </p>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Rédaction d&apos;actes, recouvrement, conseil juridique et immobilier, à vos côtés depuis{" "}
            {site.years} ans, à Cotonou et partout au Bénin.
          </p>
        </div>

        <nav aria-label="Navigation de pied de page">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-on-dark">Navigation</h2>
          <ul className="space-y-2.5 text-sm">
            {[
              ["/", "Accueil"],
              ["/services", "Services"],
              ["/maisons-a-louer", "Maisons à louer"],
              ["/biens-immobiliers", "Biens immobiliers"],
              ["/blog", "Blog"],
              ["/a-propos", "À propos"],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link className="hover:text-white" href={href}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-on-dark">Expertises</h2>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/services#redaction">Rédaction de contrats</Link></li>
            <li><Link className="hover:text-white" href="/services#recouvrement">Recouvrement de créances</Link></li>
            <li><Link className="hover:text-white" href="/services#conseil">Conseil juridique</Link></li>
            <li><Link className="hover:text-white" href="/services#immobilier">Vente, achat & gestion</Link></li>
            <li><Link className="hover:text-white" href="/maisons-a-louer">Location de maisons</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-on-dark">Contact</h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a className="hover:text-white" href={site.phoneHref}>
                Tél : {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a className="hover:text-white" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">
                WhatsApp : {site.whatsappDisplay}
              </a>
            </li>
            <li>{site.address}</li>
            <li>{site.hoursDisplay}</li>
            <li className="flex gap-4 pt-2">
              <a className="font-semibold text-sky hover:text-white" href={site.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
              <a className="font-semibold text-sky hover:text-white" href={site.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Cabinet M Conseils. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <Link className="hover:text-white" href="/confidentialite">
              Politique de confidentialité
            </Link>
            <span>{site.city}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
