import type { Metadata } from "next";
import Link from "next/link";
import RentalCard from "@/components/RentalCard";
import Skyline from "@/components/Skyline";
import SplitWords from "@/components/SplitWords";
import {
  ArrowIcon,
  CalendarIcon,
  DocIcon,
  KeyIcon,
  SearchIcon,
  ShieldIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { getRentalStats, listRentalLocations, listRentals } from "@/lib/queries";
import { site, waLink } from "@/lib/site";
import { formatPrice } from "@/lib/utils";

// Les filtres sont dans l'URL : rendu à la demande.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Maisons et appartements à louer à Cotonou et au Bénin",
  description:
    "Maisons, villas, appartements et studios à louer à Cotonou, Abomey-Calavi et environs. Logements vérifiés, visite accompagnée et bail sécurisé par le Cabinet M Conseils.",
  alternates: { canonical: "/maisons-a-louer" },
  openGraph: {
    title: "Maisons à louer | Cabinet M Conseils",
    description:
      "Trouvez un logement vérifié : loyer, caution, avance et disponibilité affichés clairement. Visite sur simple message WhatsApp.",
    url: "/maisons-a-louer",
  },
};

const PAGE_SIZE = 12;

const RENT_OPTIONS = [50_000, 75_000, 100_000, 150_000, 200_000, 300_000, 500_000, 1_000_000];

const TYPE_OPTIONS = [
  { value: "", label: "Tous" },
  { value: "maison", label: "Maisons & villas" },
  { value: "appartement", label: "Appartements" },
  { value: "immeuble", label: "Immeubles" },
  { value: "bureau", label: "Bureaux" },
];

type SearchParams = {
  q?: string;
  type?: string;
  ville?: string;
  quartier?: string;
  chambres?: string;
  budget?: string;
  meuble?: string;
  dispo?: string;
  tri?: string;
  page?: string;
};

export default async function RentalsPage({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(Number(searchParams.page) || 1, 1);
  const filters = {
    q: searchParams.q?.slice(0, 80),
    type: searchParams.type,
    city: searchParams.ville,
    district: searchParams.quartier,
    bedrooms: Number(searchParams.chambres) || undefined,
    maxRent: Number(searchParams.budget) || undefined,
    furnished: searchParams.meuble === "1",
    available: searchParams.dispo === "1",
    sort: (["recent", "prix-asc", "prix-desc"].includes(searchParams.tri ?? "")
      ? searchParams.tri
      : "recent") as "recent" | "prix-asc" | "prix-desc",
  };

  let rows: Awaited<ReturnType<typeof listRentals>>["rows"] = [];
  let total = 0;
  let locations = { cities: [] as string[], districts: [] as string[] };
  let stats = { total: 0, available: 0, minPrice: null as number | null, cities: 0 };
  let dbError = false;

  try {
    const [result, locs, st] = await Promise.all([
      listRentals({ ...filters, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
      listRentalLocations(),
      getRentalStats(),
    ]);
    rows = result.rows;
    total = result.total;
    locations = locs;
    stats = st;
  } catch (error) {
    console.error(error);
    dbError = true;
  }

  const activeFilters = Object.entries(searchParams).filter(
    ([k, v]) => v && !["page", "tri"].includes(k)
  ).length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) if (v && k !== "page") params.set(k, v);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/maisons-a-louer${qs ? `?${qs}` : ""}#resultats`;
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Logements à louer – Cabinet M Conseils",
    itemListElement: rows.map((p, i) => ({
      "@type": "ListItem",
      position: (page - 1) * PAGE_SIZE + i + 1,
      url: `${site.url}/biens-immobiliers/${p.slug}`,
      name: p.title,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ============================== HERO ============================== */}
      <section className="relative -mt-[84px] overflow-hidden bg-dark pb-56 pt-[140px] text-on-dark sm:pb-64 sm:pt-[160px]">
        <div className="aurora aurora-dark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="bg-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />
        <Skyline className="pointer-events-none absolute inset-x-0 bottom-0 h-[170px] w-full opacity-80 sm:h-[210px]" />

        <div className="container-x relative">
          <p className="eyebrow eyebrow-dark animate-fade-up">Maisons à louer</p>
          <h1 className="max-w-4xl text-[36px] leading-[1.04] text-white sm:text-6xl lg:text-[68px]">
            <SplitWords
              text="Trouvez le logement qui vous *ressemble,* en toute *sécurité.*"
              highlightClass="text-gradient-light"
            />
          </h1>
          <p className="mt-6 max-w-2xl animate-fade-up text-[17px] leading-relaxed text-on-dark-dim" style={{ animationDelay: "600ms" }}>
            Des maisons, villas et appartements sélectionnés à Cotonou et environs. Loyer, caution,
            avance et disponibilité affichés clairement. Une visite ? Un simple message suffit.
          </p>

          {/* Recherche rapide */}
          <form
            action="/maisons-a-louer"
            className="mt-9 grid max-w-3xl animate-fade-up gap-2 rounded-2xl bg-white p-2 shadow-raise sm:grid-cols-[1.4fr_1fr_auto]"
            style={{ animationDelay: "750ms" }}
          >
            <label className="flex items-center gap-2 rounded-xl px-3 sm:border-r sm:border-line">
              <SearchIcon className="h-5 w-5 shrink-0 text-brand-light" />
              <span className="sr-only">Quartier ou mot-clé</span>
              <input
                name="q"
                defaultValue={searchParams.q}
                placeholder="Quartier, ville, mot-clé…"
                className="w-full bg-transparent py-3 text-sm text-ink outline-none placeholder:text-ink-faint"
              />
            </label>
            <label className="flex items-center gap-2 rounded-xl px-3">
              <span className="sr-only">Budget maximum</span>
              <KeyIcon className="h-5 w-5 shrink-0 text-brand-light" />
              <select name="budget" defaultValue={searchParams.budget ?? ""} className="w-full bg-transparent py-3 text-sm text-ink outline-none">
                <option value="">Budget mensuel</option>
                {RENT_OPTIONS.map((v) => (
                  <option key={v} value={v}>
                    Jusqu&apos;à {formatPrice(v)}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn-brand !rounded-xl">
              Rechercher
            </button>
          </form>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4" data-stagger>
            {[
              { n: stats.available, l: "logements disponibles" },
              { n: stats.cities, l: stats.cities > 1 ? "villes couvertes" : "ville couverte" },
              { n: site.years, l: "ans d'expertise juridique" },
            ].map((s) => (
              <div key={s.l}>
                <dt className="sr-only">{s.l}</dt>
                <dd>
                  <span className="font-display text-4xl font-extrabold text-white" data-count={s.n}>
                    {s.n}
                  </span>
                  <span className="mt-1 block text-xs font-semibold uppercase tracking-wider text-on-dark-dim">{s.l}</span>
                </dd>
              </div>
            ))}
            {stats.minPrice ? (
              <div>
                <dt className="sr-only">Loyer à partir de</dt>
                <dd>
                  <span className="font-display text-4xl font-extrabold text-gradient-light">
                    {new Intl.NumberFormat("fr-FR", { notation: "compact" }).format(stats.minPrice)}
                  </span>
                  <span className="mt-1 block text-xs font-semibold uppercase tracking-wider text-on-dark-dim">FCFA / mois minimum</span>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </section>

      {/* =========================== RÉSULTATS ============================ */}
      <section id="resultats" className="relative z-10 -mt-16 scroll-mt-28 pb-20">
        <div className="container-x">
          {/* Filtres détaillés */}
          <details open className="group [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-line bg-raised px-5 py-4 text-sm font-bold text-ink shadow-card sm:hidden">
              Affiner la recherche {activeFilters ? `(${activeFilters})` : ""}
              <span className="text-brand transition-transform duration-300 group-open:rotate-180">▾</span>
            </summary>
            <form
              action="/maisons-a-louer#resultats"
              className="filters-panel mt-3 grid gap-4 rounded-xl border border-line bg-raised p-5 shadow-raise sm:mt-0 sm:grid-cols-2 lg:grid-cols-6"
            >
              <input type="hidden" name="q" value={searchParams.q ?? ""} />
              <div className="lg:col-span-2">
                <span className="field-label">Type de logement</span>
                <div className="flex flex-wrap gap-1.5">
                  {TYPE_OPTIONS.map((t) => (
                    <label key={t.value} className="cursor-pointer">
                      <input
                        type="radio"
                        name="type"
                        value={t.value}
                        defaultChecked={(searchParams.type ?? "") === t.value}
                        className="peer sr-only"
                      />
                      <span className="inline-block rounded-full border border-line-strong px-3 py-1.5 text-xs font-semibold text-ink-dim transition peer-checked:border-transparent peer-checked:bg-brand-gradient peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-light">
                        {t.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="ville">Ville</label>
                <select id="ville" name="ville" defaultValue={searchParams.ville ?? ""} className="field">
                  <option value="">Toutes</option>
                  {locations.cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="quartier">Quartier</label>
                <select id="quartier" name="quartier" defaultValue={searchParams.quartier ?? ""} className="field">
                  <option value="">Tous</option>
                  {locations.districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <span className="field-label">Chambres</span>
                <div className="flex gap-1">
                  {["", "1", "2", "3", "4"].map((n) => (
                    <label key={n} className="flex-1 cursor-pointer">
                      <input
                        type="radio"
                        name="chambres"
                        value={n}
                        defaultChecked={(searchParams.chambres ?? "") === n}
                        className="peer sr-only"
                      />
                      <span className="block rounded-md border border-line-strong py-2 text-center text-xs font-bold text-ink-dim transition peer-checked:border-transparent peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-light">
                        {n ? `${n}+` : "Tout"}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="budget">Loyer max.</label>
                <select id="budget" name="budget" defaultValue={searchParams.budget ?? ""} className="field">
                  <option value="">Sans limite</option>
                  {RENT_OPTIONS.map((v) => (
                    <option key={v} value={v}>{formatPrice(v)}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 lg:col-span-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
                  <input type="checkbox" name="meuble" value="1" defaultChecked={searchParams.meuble === "1"} className="h-4 w-4 accent-[#1E3A8A]" />
                  Meublé uniquement
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
                  <input type="checkbox" name="dispo" value="1" defaultChecked={searchParams.dispo === "1"} className="h-4 w-4 accent-[#1E3A8A]" />
                  Disponibles uniquement
                </label>
              </div>
              <div>
                <label className="field-label" htmlFor="tri">Trier par</label>
                <select id="tri" name="tri" defaultValue={filters.sort} className="field">
                  <option value="recent">Pertinence</option>
                  <option value="prix-asc">Loyer croissant</option>
                  <option value="prix-desc">Loyer décroissant</option>
                </select>
              </div>
              <div className="flex items-end gap-2 sm:col-span-2">
                <button type="submit" className="btn-brand flex-1">Appliquer</button>
                {activeFilters > 0 && (
                  <Link href="/maisons-a-louer#resultats" className="btn-ghost">Effacer</Link>
                )}
              </div>
            </form>
          </details>

          {dbError ? (
            <p className="mt-10 rounded-lg border border-line bg-raised p-6 text-ink-dim">
              La liste des logements est momentanément indisponible. Contactez-nous sur WhatsApp au{" "}
              {site.whatsappDisplay} : nous vous envoyons les disponibilités du moment.
            </p>
          ) : rows.length ? (
            <>
              <p className="mt-10 text-sm text-ink-faint">
                <strong className="text-ink">{total}</strong> logement{total > 1 ? "s" : ""}
                {activeFilters ? " correspondant à votre recherche" : " à louer"}
                {pages > 1 ? ` · page ${page} sur ${pages}` : ""}
              </p>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6" data-stagger key={JSON.stringify(searchParams)}>
                {rows.map((property) => (
                  <RentalCard key={property.id} property={property} />
                ))}
              </div>

              {pages > 1 && (
                <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
                  {page > 1 && (
                    <Link href={pageHref(page - 1)} className="btn-ghost !px-4 !py-2">← Précédent</Link>
                  )}
                  {Array.from({ length: pages }, (_, i) => i + 1)
                    .filter((p) => Math.abs(p - page) <= 2 || p === 1 || p === pages)
                    .map((p) => (
                      <Link
                        key={p}
                        href={pageHref(p)}
                        aria-current={p === page ? "page" : undefined}
                        className={`grid h-10 w-10 place-items-center rounded-full text-sm font-bold transition ${
                          p === page ? "bg-brand-gradient text-white shadow-glow" : "bg-raised text-ink-dim hover:text-brand"
                        }`}
                      >
                        {p}
                      </Link>
                    ))}
                  {page < pages && (
                    <Link href={pageHref(page + 1)} className="btn-ghost !px-4 !py-2">Suivant →</Link>
                  )}
                </nav>
              )}
            </>
          ) : (
            <div className="mt-10 overflow-hidden rounded-xl border border-dashed border-line-strong bg-raised p-10 text-center" data-reveal="zoom">
              <span className="float-y mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-gradient text-white shadow-glow">
                <KeyIcon className="h-7 w-7" />
              </span>
              <p className="mt-6 font-display text-2xl font-bold text-ink">
                {activeFilters ? "Aucun logement ne correspond à ces critères." : "De nouveaux logements arrivent bientôt."}
              </p>
              <p className="mx-auto mt-2 max-w-lg text-sm text-ink-dim">
                Certains logements ne sont pas encore publiés en ligne. Dites-nous ce que vous cherchez
                (quartier, budget, nombre de chambres) : nous vous prévenons dès qu&apos;un bien correspond.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={waLink("Bonjour Cabinet M Conseils, je cherche un logement à louer. Voici mes critères : quartier …, budget …, nombre de chambres …")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Envoyer mes critères
                </a>
                {activeFilters > 0 && (
                  <Link href="/maisons-a-louer#resultats" className="btn-ghost">Voir tous les logements</Link>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ======================== COMMENT ÇA MARCHE ======================== */}
      <section className="bg-bg-alt py-24">
        <div className="container-x">
          <div className="mx-auto max-w-3xl text-center" data-reveal="up">
            <p className="eyebrow">Louer avec nous</p>
            <h2 className="text-[32px] text-ink sm:text-5xl">
              De la visite à la remise des clés, <span className="draw-underline">sans stress.</span>
            </h2>
          </div>
          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-stagger>
            {[
              { icon: SearchIcon, t: "Choisissez", d: "Parcourez les logements, comparez loyers et conditions, filtrez par quartier." },
              { icon: CalendarIcon, t: "Visitez", d: "Réservez une visite par WhatsApp : un membre de l'équipe vous accompagne." },
              { icon: DocIcon, t: "Signez", d: "Le cabinet prépare un bail clair qui protège locataire et propriétaire." },
              { icon: KeyIcon, t: "Emménagez", d: "État des lieux d'entrée, remise des clés, et nous restons joignables." },
            ].map((step, i) => (
              <li key={step.t} className="tilt spotlight card relative overflow-hidden rounded-xl p-7">
                <span className="absolute -right-3 -top-6 font-display text-[110px] font-extrabold leading-none text-brand/[0.06]">
                  {i + 1}
                </span>
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-gradient text-white shadow-glow">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-xl text-ink">{step.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-dim">{step.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ========================= GARANTIES + FAQ ========================= */}
      <section className="py-24">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div data-reveal="left">
            <p className="eyebrow">Notre engagement</p>
            <h2 className="text-[32px] text-ink sm:text-[42px]">Un cabinet juridique derrière chaque location.</h2>
            <ul className="mt-8 space-y-4">
              {[
                "Logements et propriétaires identifiés avant publication",
                "Loyer, caution, avance et frais affichés sans détour",
                "Bail rédigé et expliqué par nos juristes",
                "État des lieux d'entrée et de sortie",
                "Un interlocuteur joignable pendant toute la location",
              ].map((g) => (
                <li key={g} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                    <ShieldIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-ink">{g}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3" data-stagger>
            {[
              {
                q: "Comment organiser une visite ?",
                a: "Cliquez sur « Visiter » sur la fiche du logement : un message WhatsApp pré-rempli s'ouvre. Indiquez vos disponibilités, nous confirmons le rendez-vous.",
              },
              {
                q: "Que signifient caution et avance ?",
                a: "L'avance correspond aux loyers payés d'avance à l'entrée ; la caution est un dépôt de garantie restitué en fin de bail, après l'état des lieux de sortie. Les montants exacts sont indiqués sur chaque fiche.",
              },
              {
                q: "Quels documents dois-je préparer ?",
                a: "En général une pièce d'identité valide et un contact joignable. Nous vous précisons la liste exacte selon le logement avant la signature.",
              },
              {
                q: "Je suis propriétaire : pouvez-vous louer mon bien ?",
                a: "Oui. Nous proposons la mise en location et la gestion locative : recherche du locataire, bail, état des lieux et suivi. Écrivez-nous pour en parler.",
              },
            ].map((item) => (
              <details key={item.q} className="group card overflow-hidden rounded-xl [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-ink">
                  {item.q}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="animate-fade-up px-5 pb-5 text-sm leading-relaxed text-ink-dim">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ========================== PROPRIÉTAIRES ========================= */}
      <section>
        <div className="container-x">
          <div data-reveal="zoom" className="relative overflow-hidden rounded-2xl bg-brand-gradient p-8 text-white shadow-glow sm:p-14">
            <div className="bg-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky">Propriétaires</p>
                <h2 className="mt-3 text-3xl text-white sm:text-[42px]">Confiez-nous votre bien, louez-le en toute sérénité.</h2>
                <p className="mt-4 max-w-xl text-on-dark-dim">
                  Recherche de locataires sérieux, bail sécurisé, état des lieux et gestion locative
                  transparente : notre expertise juridique protège vos revenus.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <a
                  href={waLink("Bonjour Cabinet M Conseils, je suis propriétaire et je souhaite mettre mon bien en location.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  className="btn bg-white text-brand hover:bg-sky/20 hover:text-white"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Proposer mon bien
                </a>
                <Link href="/services#immobilier" className="btn-light">
                  Gestion locative <ArrowIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
