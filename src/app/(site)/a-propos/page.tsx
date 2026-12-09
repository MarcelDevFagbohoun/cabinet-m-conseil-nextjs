import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { ArrowIcon, WhatsAppIcon } from "@/components/Icons";
import { site, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "À propos du cabinet",
  description:
    "Cabinet M Conseils, 15 ans au service des particuliers, entreprises et institutions au Bénin : rédaction d'actes, recouvrement, conseil juridique et immobilier.",
  alternates: { canonical: "/a-propos" },
  openGraph: {
    title: "À propos | Cabinet M Conseils",
    description:
      "Un cabinet à taille humaine, une exigence de grand cabinet. 15 ans d'accompagnement juridique et immobilier au Bénin.",
    url: "/a-propos",
  },
};

export default function AProposPage() {
  return (
    <>
      <PageHero
        eyebrow="Le cabinet"
        title="Derrière chaque acte, une *confiance* à protéger."
        intro={`Installé à Fidjrossè (Cotonou) et intervenant partout au Bénin, le Cabinet M Conseils accompagne particuliers, entreprises et institutions depuis ${site.years} ans.`}
      />

      <section className="pb-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div data-reveal="mask" className="relative aspect-[4/3] overflow-hidden rounded-xl shadow-raise">
            <Image
              src="/images/equipe-cabinet.jpg"
              alt="L'équipe du Cabinet M Conseils réunie"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/60 to-transparent" />
          </div>

          <div>
            <blockquote data-reveal="up" className="relative rounded-xl bg-brand-gradient p-8 font-display text-xl leading-relaxed text-white shadow-glow">
              <span className="absolute -top-6 left-6 font-display text-8xl leading-none text-sky/60">“</span>
              Derrière chaque acte que nous rédigeons, il y a une personne, une famille ou une
              entreprise qui nous fait confiance. C&apos;est cette confiance que nous protégeons,
              dossier après dossier, depuis {site.years} ans.
              <footer className="mt-4 font-body text-sm font-semibold uppercase tracking-widest text-on-dark-dim">
                L&apos;équipe du Cabinet M Conseils
              </footer>
            </blockquote>

            <div className="prose-cmc mt-10" data-reveal="up">
              <p>
                Nous accompagnons nos clients sur l&apos;ensemble du cycle de vie de leurs engagements :
                de la rédaction de l&apos;acte à son exécution, jusqu&apos;au recouvrement lorsque cela
                devient nécessaire, et dans tous leurs projets immobiliers, de l&apos;achat d&apos;une
                parcelle à la location d&apos;une maison.
              </p>
              <p>
                Notre conviction est simple : un dossier bien préparé évite un contentieux coûteux.
                C&apos;est pourquoi nous consacrons autant d&apos;attention à la rédaction et à la
                vérification qu&apos;à la défense de vos intérêts.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-dark py-20 text-on-dark">
        <div className="aurora aurora-dark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="container-x relative grid gap-5 sm:grid-cols-3" data-stagger>
          {[
            { n: site.years, s: "", pad: 0, t: "Années d'accompagnement", d: "Plus d'une décennie aux côtés de nos clients, sur des dossiers simples comme complexes." },
            { n: 5, s: "", pad: 2, t: "Domaines d'intervention", d: "Rédaction d'actes, recouvrement, conseil juridique, immobilier et veille, sous un même toit." },
            { n: 1, s: "", pad: 2, t: "Interlocuteur, du début à la fin", d: "Un accompagnement suivi, sans dilution de responsabilité entre plusieurs intervenants." },
          ].map((item) => (
            <div key={item.t} className="spotlight glass-dark rounded-xl p-8">
              <span
                className="font-display text-5xl font-extrabold text-gradient-light"
                data-count={item.n}
                data-pad={item.pad}
              >
                {String(item.n).padStart(item.pad, "0")}
              </span>
              <h2 className="mt-4 text-lg text-white">{item.t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-on-dark-dim">{item.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pt-20">
        <div
          data-reveal="zoom"
          className="container-x flex flex-wrap items-center justify-between gap-6"
        >
          <div className="flex w-full flex-wrap items-center justify-between gap-6 rounded-xl border border-line bg-raised p-8 shadow-card sm:p-10">
            <div>
              <h2 className="text-2xl text-ink sm:text-3xl">Parlons de votre situation</h2>
              <p className="mt-2 text-sm text-ink-dim">
                WhatsApp {site.whatsappDisplay} · Tél. {site.phoneDisplay}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={waLink("Bonjour Cabinet M Conseils, je souhaite échanger avec votre équipe.")}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                className="btn-whatsapp"
              >
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp
              </a>
              <Link href="/contact" className="btn-ghost">
                Nous écrire <ArrowIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
