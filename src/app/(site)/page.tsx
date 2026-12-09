import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import PropertyCard from "@/components/PropertyCard";
import Skyline from "@/components/Skyline";
import SplitWords from "@/components/SplitWords";
import {
  ArrowIcon,
  CalendarIcon,
  DocIcon,
  KeyIcon,
  PhoneIcon,
  SearchIcon,
  ShieldIcon,
  SparkIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { getRentalStats, listProperties, listRentals } from "@/lib/queries";
import { services, site, waLink } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `${site.name} - Rédaction d'actes, recouvrement, conseil juridique & immobilier`,
  description: site.description,
  alternates: { canonical: "/" },
};

const MARQUEE = [
  "Rédaction de contrats",
  "Recouvrement de créances",
  "Conseil juridique",
  "Maisons à louer",
  "Vente & achat de biens",
  "Gestion locative",
  "Titres fonciers vérifiés",
  "Veille juridique",
];

export default async function HomePage() {
  let featured: Awaited<ReturnType<typeof listProperties>> = [];
  let rentals: Awaited<ReturnType<typeof listRentals>>["rows"] = [];
  let rentalStats = { total: 0, available: 0, minPrice: null as number | null, cities: 0 };

  const [f, r, s] = await Promise.allSettled([
    listProperties({ limit: 3 }),
    listRentals({ limit: 3, available: true }),
    getRentalStats(),
  ]);
  if (f.status === "fulfilled") featured = f.value;
  if (r.status === "fulfilled") rentals = r.value.rows;
  if (s.status === "fulfilled") rentalStats = s.value;

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="relative -mt-[84px] overflow-hidden pt-[84px]">
        <div className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="container-x relative grid gap-14 pb-20 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-28 lg:pt-16">
          <div>
            <p className="eyebrow animate-fade-up">
              {site.years} ans d&apos;expérience · Cotonou, Bénin
            </p>
            <h1 className="text-[40px] leading-[1.02] text-ink sm:text-[60px] lg:text-[68px]">
              <SplitWords text="La rigueur du *droit,* la sérénité de votre *immobilier.*" />
            </h1>

            <p
              className="mt-6 max-w-xl animate-fade-up text-[17px] leading-relaxed text-ink-dim"
              style={{ animationDelay: "700ms" }}
            >
              Nous rédigeons, sécurisons et défendons vos engagements, et nous vous trouvons un
              logement vérifié. Une seule équipe pour votre{" "}
              <span className="word-rotator font-semibold text-brand">
                {["contrat", "créance", "maison à louer", "achat immobilier"].map((w, i) => (
                  <span key={w} style={{ ["--i" as string]: i }}>
                    {w}
                  </span>
                ))}
              </span>
            </p>

            <div className="mt-9 flex animate-fade-up flex-wrap gap-3" style={{ animationDelay: "850ms" }}>
              <Link href="/maisons-a-louer" data-magnetic className="btn-brand">
                <KeyIcon className="h-4 w-4" />
                Trouver une maison à louer
              </Link>
              <a
                href={waLink("Bonjour Cabinet M Conseils, je souhaite obtenir des renseignements.")}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                className="btn-ghost"
              >
                <WhatsAppIcon className="h-4 w-4 text-whatsapp" />
                Parler à un juriste
              </a>
            </div>

            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-3 sm:gap-4" data-stagger>
              {[
                { n: site.years, s: "", v: "ans d'expérience" },
                { n: 5, s: "", v: "domaines d'expertise", pad: 2 },
                { n: 100, s: "%", v: "biens vérifiés" },
              ].map((stat) => (
                <div key={stat.v} className="glass rounded-lg p-4 shadow-card sm:p-5">
                  <dt className="sr-only">{stat.v}</dt>
                  <dd>
                    <span
                      className="block font-display text-3xl font-extrabold text-gradient sm:text-4xl"
                      data-count={stat.n}
                      data-suffix={stat.s}
                      data-pad={stat.pad ?? 0}
                    >
                      {String(stat.n).padStart(stat.pad ?? 0, "0")}
                      {stat.s}
                    </span>
                    <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                      {stat.v}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Composition visuelle : droit + immobilier */}
          <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
            <div className="relative h-[440px] sm:h-[540px]">
              <div
                data-reveal="mask"
                className="absolute right-0 top-0 h-[78%] w-[80%] overflow-hidden rounded-xl shadow-raise"
              >
                <div data-parallax="0.06" className="absolute -inset-y-10 inset-x-0">
                  <Image
                    src="/images/conseil-juridique.jpg"
                    alt="Balance de la justice et marteau de juge : le conseil juridique du cabinet"
                    fill
                    sizes="(max-width: 1024px) 80vw, 40vw"
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-tr from-brand/40 via-transparent to-transparent" />
              </div>

              <div
                data-reveal="mask"
                style={{ ["--d" as string]: "350ms" }}
                className="absolute bottom-0 left-0 h-[55%] w-[58%] overflow-hidden rounded-xl border-4 border-bg shadow-raise"
              >
                <Image
                  src="/images/immobilier-remise-cles.jpg"
                  alt="Remise des clés d'un logement à un client du cabinet"
                  fill
                  sizes="(max-width: 1024px) 60vw, 28vw"
                  className="object-cover"
                  priority
                />
              </div>

              {/* Badges flottants */}
              <div className="float-y glass absolute left-[4%] top-[12%] hidden items-center gap-3 rounded-full py-2 pl-2 pr-4 shadow-card sm:flex">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-500 text-white">
                  <ShieldIcon className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold leading-tight text-ink">
                  Titre foncier
                  <span className="block font-medium text-ink-faint">contrôlé par nos juristes</span>
                </span>
              </div>
              <div className="float-y-slow glass absolute bottom-[10%] right-[2%] flex items-center gap-3 rounded-lg p-3 shadow-card">
                <span className="relative grid h-10 w-10 place-items-center rounded-full bg-brand-gradient text-white">
                  <KeyIcon className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold leading-tight text-ink">
                  {rentalStats.available > 0 ? (
                    <>
                      <span data-count={rentalStats.available}>{rentalStats.available}</span> logement
                      {rentalStats.available > 1 ? "s" : ""}
                    </>
                  ) : (
                    "Logements"
                  )}
                  <span className="block font-medium text-ink-faint">à louer en ce moment</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="scroll-cue absolute bottom-6 left-1/2 hidden -translate-x-1/2 lg:block" aria-hidden="true">
          <div className="grid h-10 w-6 justify-center rounded-full border-2 border-ink/20 pt-2">
            <span className="block h-2 w-1 rounded-full bg-brand" />
          </div>
        </div>
      </section>

      {/* ============================ MARQUEE ============================ */}
      <section className="relative overflow-hidden bg-dark py-6" aria-label="Nos domaines">
        <div className="marquee">
          {[0, 1].map((k) => (
            <div key={k} className="marquee-track" aria-hidden={k === 1}>
              {MARQUEE.map((item) => (
                <span key={item} className="flex shrink-0 items-center gap-12 font-display text-lg font-semibold text-on-dark sm:text-2xl">
                  {item}
                  <SparkIcon className="h-5 w-5 text-sky" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* =========================== EXPERTISES =========================== */}
      <section className="py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div data-reveal="up">
              <p className="eyebrow">Nos expertises</p>
              <h2 className="max-w-3xl text-[32px] text-ink sm:text-5xl">
                Cinq domaines, une seule exigence : <span className="draw-underline">votre sécurité.</span>
              </h2>
            </div>
            <Link href="/services" className="btn-ghost" data-reveal="right">
              Tous nos services <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-6" data-stagger>
            {services.map((service, i) => (
              <Link
                key={service.id}
                href={`/services#${service.id}`}
                className={`tilt spotlight group relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-xl p-7 text-white shadow-card ${
                  i < 2 ? "lg:col-span-3 lg:min-h-[380px]" : "lg:col-span-2"
                }`}
              >
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 40vw"
                  className="object-cover transition duration-[1400ms] ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/60 to-dark/5 transition duration-500 group-hover:via-brand-deep/60" />
                <div className="relative z-[2]">
                  <span className="font-display text-sm font-bold text-sky">{service.num}</span>
                  <h3 className="mt-2 text-xl text-white sm:text-2xl">{service.title}</h3>
                  <p className="mt-3 line-clamp-3 max-h-0 text-sm leading-relaxed text-on-dark-dim opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100 max-lg:max-h-24 max-lg:opacity-100">
                    {service.short}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white">
                    Découvrir
                    <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================= MAISONS À LOUER ======================== */}
      <section className="relative overflow-hidden bg-dark py-24 text-on-dark">
        <div className="aurora aurora-dark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="bg-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />
        <Skyline className="pointer-events-none absolute inset-x-0 bottom-0 h-[220px] w-full opacity-60" />

        <div className="container-x relative">
          <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div data-reveal="up">
              <p className="eyebrow eyebrow-dark">Nouveau · Maisons à louer</p>
              <h2 className="max-w-3xl text-[32px] text-white sm:text-5xl">
                Votre prochain chez-vous, <span className="text-gradient-light">vérifié</span> par des juristes.
              </h2>
              <p className="mt-5 max-w-2xl text-on-dark-dim">
                Maisons, appartements et studios à Cotonou et environs : visite organisée, bail rédigé
                par le cabinet, état des lieux contradictoire. Pas de mauvaise surprise.
              </p>
            </div>
            <Link href="/maisons-a-louer" data-magnetic className="btn-brand self-start lg:self-end" data-reveal="right">
              Voir les logements disponibles <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>

          {rentals.length ? (
            <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6" data-stagger>
              {rentals.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="mt-12 grid gap-4 sm:grid-cols-3" data-stagger>
              {[
                { icon: SearchIcon, t: "Dites-nous ce que vous cherchez", d: "Quartier, budget, nombre de chambres : nous cherchons pour vous." },
                { icon: CalendarIcon, t: "Visite accompagnée", d: "Un membre de l'équipe vous fait visiter et répond à vos questions." },
                { icon: DocIcon, t: "Bail sécurisé", d: "Contrat rédigé par le cabinet, conditions claires, état des lieux." },
              ].map((item) => (
                <div key={item.t} className="glass-dark rounded-lg p-6">
                  <item.icon className="h-6 w-6 text-sky" />
                  <h3 className="mt-4 text-lg text-white">{item.t}</h3>
                  <p className="mt-2 text-sm text-on-dark-dim">{item.d}</p>
                </div>
              ))}
            </div>
          )}
          <div className="h-24 sm:h-32" />
        </div>
      </section>

      {/* ========================== BIENS À LA UNE ========================= */}
      {featured.length > 0 && (
        <section className="py-24">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div data-reveal="up">
                <p className="eyebrow">Biens immobiliers</p>
                <h2 className="text-[32px] text-ink sm:text-5xl">Nos biens vérifiés à la une</h2>
              </div>
              <Link href="/biens-immobiliers" className="btn-ghost" data-reveal="right">
                Voir tous les biens <ArrowIcon className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6" data-stagger>
              {featured.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================== MÉTHODE ============================== */}
      <section className="relative overflow-hidden bg-bg-alt py-24">
        <div className="container-x">
          <div className="mx-auto max-w-3xl text-center" data-reveal="up">
            <p className="eyebrow">Notre méthode</p>
            <h2 className="text-[32px] text-ink sm:text-5xl">Quatre étapes, zéro zone d&apos;ombre.</h2>
          </div>

          <ol className="relative mt-16 grid gap-6 md:grid-cols-4" data-stagger>
            <span
              aria-hidden="true"
              className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-gradient-to-r from-brand/0 via-brand-light/50 to-brand/0 md:block"
            />
            {[
              { icon: PhoneIcon, t: "Écoute", d: "Un premier échange, gratuit, pour comprendre votre situation." },
              { icon: SearchIcon, t: "Analyse", d: "Vérification des documents, des titres et des risques." },
              { icon: DocIcon, t: "Action", d: "Rédaction, négociation, procédure ou recherche de logement." },
              { icon: ShieldIcon, t: "Suivi", d: "Nous restons à vos côtés jusqu'à la clôture du dossier." },
            ].map((step, i) => (
              <li key={step.t} className="relative text-center">
                <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-brand shadow-card ring-1 ring-line">
                  <step.icon className="h-7 w-7" />
                  <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-brand-gradient text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-xl text-ink">{step.t}</h3>
                <p className="mx-auto mt-2 max-w-[240px] text-sm leading-relaxed text-ink-dim">{step.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ========================= POURQUOI NOUS ========================== */}
      <section className="py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="relative" data-reveal="left">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl shadow-raise sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src="/images/equipe-cabinet.jpg"
                alt="L'équipe du Cabinet M Conseils"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/70 via-transparent to-transparent" />
              <p className="absolute bottom-6 left-6 right-6 font-display text-2xl font-bold text-white">
                « {site.slogan} »
              </p>
            </div>
            <div className="shine-border glass absolute -right-3 -top-5 rounded-lg px-5 py-4 shadow-card sm:-right-6">
              <span className="block font-display text-4xl font-extrabold text-gradient" data-count={site.years}>
                {site.years}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-faint">ans de confiance</span>
            </div>
          </div>

          <div>
            <div data-reveal="up">
              <p className="eyebrow">Pourquoi nous choisir</p>
              <h2 className="text-[32px] text-ink sm:text-5xl">
                Un cabinet à taille humaine, une exigence de grand cabinet.
              </h2>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2" data-stagger>
              {[
                { t: "Rigueur & discrétion", d: "Chaque dossier est traité avec confidentialité et méthode, du premier échange jusqu'à sa clôture." },
                { t: "Disponibilité réelle", d: "Un accès direct par WhatsApp pour poser vos questions et suivre votre dossier." },
                { t: "Tarifs transparents", d: "Nos honoraires sont expliqués avant toute mission, sans frais cachés." },
                { t: `${site.years} ans de confiance`, d: "Une expérience éprouvée auprès de particuliers, d'entreprises et d'institutions." },
              ].map((item) => (
                <div key={item.t} className="spotlight card rounded-lg p-6 transition duration-300 hover:-translate-y-1 hover:shadow-raise">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand/10 text-brand">
                    <ShieldIcon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg text-ink">{item.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-dim">{item.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
