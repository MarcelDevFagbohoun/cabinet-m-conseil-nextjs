import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactForm from "@/components/ContactForm";
import Gallery from "@/components/Gallery";
import ViewTracker from "@/components/ViewTracker";
import {
  AreaIcon,
  BathIcon,
  BedIcon,
  CalendarIcon,
  DocIcon,
  PinIcon,
  ShieldIcon,
  SofaIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { statusLabels, statusStyles } from "@/components/PropertyCard";
import { getPropertyBySlug, listAllPropertySlugs } from "@/lib/queries";
import { site, waLink } from "@/lib/site";
import {
  absoluteUrl,
  DOC_TYPES,
  formatArea,
  formatAvailability,
  formatPrice,
  formatRent,
  PROPERTY_TYPES,
} from "@/lib/utils";

export const revalidate = 120;

export async function generateStaticParams() {
  try {
    const rows = await listAllPropertySlugs();
    return rows.map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const property = await getPropertyBySlug(params.slug).catch(() => null);
  if (!property) return { title: "Bien introuvable" };

  const title = property.meta_title || property.title;
  const description =
    property.meta_description ||
    property.excerpt ||
    `${property.title} : bien vérifié par le Cabinet M Conseils.`;
  const image = absoluteUrl(property.cover_image, site.url);

  return {
    title,
    description,
    alternates: { canonical: `/biens-immobiliers/${property.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/biens-immobiliers/${property.slug}`,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function PropertyPage({ params }: { params: { slug: string } }) {
  const property = await getPropertyBySlug(params.slug).catch(() => null);
  if (!property) notFound();

  const typeLabel = PROPERTY_TYPES.find((t) => t.value === property.type)?.label ?? property.type;
  const area = formatArea(property.area_sqm);
  const isRental = property.transaction === "location";
  const price = property.price_on_request
    ? isRental
      ? "Loyer sur demande"
      : "Prix sur demande"
    : isRental
      ? formatRent(property.price, property.price_unit, property.rent_period)
      : formatPrice(property.price, property.price_unit);
  const location = [property.district, property.city].filter(Boolean).join(", ");
  const backHref = isRental && property.type !== "parcelle" ? "/maisons-a-louer" : "/biens-immobiliers";
  const backLabel = isRental && property.type !== "parcelle" ? "Maisons à louer" : "Biens immobiliers";

  const images = property.images.length
    ? property.images
    : property.cover_image
      ? [{ id: 0, property_id: property.id, url: property.cover_image, alt: property.title, position: 0 }]
      : [];

  const listingLd = {
    "@type": "RealEstateListing",
    name: property.title,
    description: property.excerpt || property.description?.slice(0, 300),
    url: `${site.url}/biens-immobiliers/${property.slug}`,
    image: images.map((image) => absoluteUrl(image.url, site.url)),
    ...(property.area_sqm
      ? { floorSize: { "@type": "QuantitativeValue", value: Number(property.area_sqm), unitCode: "MTK" } }
      : {}),
    ...(property.bedrooms ? { numberOfRooms: property.bedrooms } : {}),
    ...(property.price && !property.price_on_request
      ? {
          offers: {
            "@type": "Offer",
            price: Number(property.price),
            priceCurrency: "XOF",
            availability:
              property.status === "disponible"
                ? "https://schema.org/InStock"
                : "https://schema.org/SoldOut",
          },
        }
      : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: property.city ?? "Cotonou",
      addressCountry: "BJ",
    },
  };

  const breadcrumbLd = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: site.url },
      {
        "@type": "ListItem",
        position: 2,
        name: backLabel,
        item: `${site.url}${backHref}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: property.title,
        item: `${site.url}/biens-immobiliers/${property.slug}`,
      },
    ],
  };

  const jsonLd = { "@context": "https://schema.org", "@graph": [listingLd, breadcrumbLd] };

  const specs = [
    { label: "Type", value: typeLabel },
    { label: "Transaction", value: property.transaction === "vente" ? "À vendre" : "À louer" },
    { label: "Statut", value: statusLabels[property.status] ?? property.status },
    { label: "Superficie", value: area },
    { label: "Localisation", value: [property.district, property.city].filter(Boolean).join(", ") },
    { label: "Chambres", value: property.bedrooms },
    { label: "Salons", value: property.living_rooms },
    { label: "Salles d'eau", value: property.bathrooms },
    ...(isRental ? [{ label: "Meublé", value: property.furnished ? "Oui" : "Non" }] : []),
    { label: "Niveaux", value: property.floors },
    { label: "Année de construction", value: property.year_built },
  ].filter((spec) => spec.value !== null && spec.value !== undefined && spec.value !== "");

  const rentalConditions = isRental
    ? [
        { label: "Loyer", value: price },
        { label: "Avance", value: property.advance_months ? `${property.advance_months} mois` : null },
        { label: "Caution", value: property.deposit_months ? `${property.deposit_months} mois` : null },
        { label: "Frais d'agence", value: property.agency_fee_months ? `${property.agency_fee_months} mois` : null },
      ].filter((c) => c.value)
    : [];

  const entryTotal =
    isRental && property.price && !property.price_on_request && (property.rent_period ?? "mois") === "mois"
      ? Number(property.price) *
        ((property.advance_months ?? 0) + (property.deposit_months ?? 0) + (property.agency_fee_months ?? 0))
      : 0;

  const quick = [
    { icon: BedIcon, v: property.bedrooms, l: "Chambres" },
    { icon: SofaIcon, v: property.living_rooms, l: "Salons" },
    { icon: BathIcon, v: property.bathrooms, l: "Salles d'eau" },
    { icon: AreaIcon, v: area, l: "Surface" },
  ].filter((q) => q.v);

  const interestMessage = isRental
    ? `Bonjour Cabinet M Conseils, je souhaite visiter le logement « ${property.title} » (${site.url}/biens-immobiliers/${property.slug}). Quelles sont vos disponibilités ?`
    : `Bonjour Cabinet M Conseils, je suis intéressé(e) par le bien « ${property.title} » (${site.url}/biens-immobiliers/${property.slug}).`;

  return (
    <article className="pb-12 pt-6 sm:pb-16 sm:pt-10">
      <ViewTracker id={property.id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-x">
        <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-faint">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span>/</span>
          <Link href={backHref} className="hover:text-brand">{backLabel}</Link>
          <span>/</span>
          <span className="line-clamp-1 text-ink-dim">{property.title}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="min-w-0">
            <div data-reveal="zoom">
              <Gallery images={images} title={property.title} type={property.type} />
            </div>

            <header className="mt-8" data-reveal="up">
              <div className="flex flex-wrap items-center gap-2">
                <span className="eyebrow !mb-0">{typeLabel}</span>
                <span className={`badge ${statusStyles[property.status] ?? ""}`}>
                  {statusLabels[property.status] ?? property.status}
                </span>
                {isRental && property.furnished ? <span className="badge bg-brand/10 text-brand">Meublé</span> : null}
              </div>
              <h1 className="mt-4 text-3xl text-ink sm:text-[42px]">{property.title}</h1>
              {(location || property.address) && (
                <p className="mt-3 flex items-center gap-1.5 text-ink-faint">
                  <PinIcon className="h-4 w-4 text-brand-light" />
                  {[location, property.address].filter(Boolean).join(" · ")}
                </p>
              )}
            </header>

            {quick.length > 0 && (
              <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" data-stagger>
                {quick.map((q) => (
                  <li key={q.l} className="spotlight card flex items-center gap-3 p-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand/10 text-brand">
                      <q.icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block font-display text-lg font-bold text-ink">{q.v}</span>
                      <span className="block text-[11px] uppercase tracking-wider text-ink-faint">{q.l}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {isRental && rentalConditions.length > 0 && (
              <section className="mt-10 overflow-hidden rounded-xl bg-dark p-6 text-on-dark sm:p-8" data-reveal="up">
                <h2 className="text-2xl text-white">Conditions de location</h2>
                <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {rentalConditions.map((c) => (
                    <div key={c.label} className="glass-dark rounded-lg p-4">
                      <dt className="text-[11px] font-bold uppercase tracking-widest text-sky">{c.label}</dt>
                      <dd className="mt-1 font-display text-lg font-bold text-white">{c.value}</dd>
                    </div>
                  ))}
                </dl>
                {entryTotal > 0 && (
                  <p className="mt-5 rounded-lg bg-white/[0.06] p-4 text-sm text-on-dark-dim">
                    Montant estimé à l&apos;entrée (avance + caution + frais) :{" "}
                    <strong className="font-display text-lg text-white">{formatPrice(entryTotal, property.price_unit)}</strong>
                    <span className="mt-1 block text-xs">À confirmer avec le cabinet lors de la visite.</span>
                  </p>
                )}
                <p className="mt-4 flex items-center gap-2 text-sm text-on-dark-dim">
                  <CalendarIcon className="h-4 w-4 text-sky" />
                  {property.status === "disponible"
                    ? formatAvailability(property.available_from)
                    : statusLabels[property.status]}
                </p>
              </section>
            )}

            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3" data-reveal="up">
              {specs.map((spec) => (
                <div key={spec.label} className="bg-raised p-4">
                  <dt className="text-[11px] font-bold uppercase tracking-widest text-ink-faint">{spec.label}</dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">{String(spec.value)}</dd>
                </div>
              ))}
            </dl>

            {property.description && (
              <section className="mt-10" data-reveal="up">
                <h2 className="text-2xl text-ink">Description</h2>
                <div className="prose-cmc mt-4 whitespace-pre-line">{property.description}</div>
              </section>
            )}

            {property.amenities?.length ? (
              <section className="mt-10" data-reveal="up">
                <h2 className="text-2xl text-ink">Équipements et atouts</h2>
                <ul className="mt-4 flex flex-wrap gap-2" data-stagger>
                  {property.amenities.map((item) => (
                    <li key={item} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-raised px-3.5 py-1.5 text-sm font-medium text-ink-dim">
                      <ShieldIcon className="h-3.5 w-3.5 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {property.documents.length > 0 && (
              <section className="mt-10" data-reveal="up">
                <h2 className="text-2xl text-ink">Documents disponibles</h2>
                <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line">
                  {property.documents.map((doc) => (
                    <li key={doc.id} className="flex items-center justify-between gap-4 bg-raised p-4">
                      <div className="flex items-center gap-3">
                        <DocIcon className="h-6 w-6 text-brand-light" />
                        <div>
                          <p className="text-sm font-semibold text-ink">{doc.label}</p>
                          <p className="text-xs text-ink-faint">
                            {DOC_TYPES.find((d) => d.value === doc.doc_type)?.label ?? doc.doc_type}
                          </p>
                        </div>
                      </div>
                      <a href={doc.url} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-4 !py-2 text-xs">
                        Consulter
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {property.legal_notes && (
              <section className="mt-10 rounded-xl border-l-4 border-brand-light bg-brand/[0.05] p-6" data-reveal="up">
                <h2 className="flex items-center gap-2 text-lg text-ink">
                  <ShieldIcon className="h-5 w-5 text-brand" /> Note juridique du cabinet
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-dim">{property.legal_notes}</p>
              </section>
            )}
          </div>

          {/* Colonne latérale */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="shine-border rounded-xl">
              <div className="card rounded-xl p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-ink-faint">{isRental ? "Loyer" : "Prix"}</p>
                <p className="mt-1 font-display text-[28px] font-extrabold text-gradient">{price}</p>
                {area && <p className="mt-1 text-sm text-ink-faint">Superficie : {area}</p>}
                <a
                  href={waLink(interestMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  className="btn-whatsapp mt-5 w-full"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  {isRental ? "Réserver une visite" : "Demander une visite"}
                </a>
                <a href={site.phoneHref} className="btn-ghost mt-2 w-full">
                  Appeler le {site.phoneDisplay}
                </a>
              </div>
            </div>

            <ContactForm
              propertyId={property.id}
              defaultSubject={`${isRental ? "Location" : "Bien"} : ${property.title}`}
            />
          </aside>
        </div>
      </div>
    </article>
  );
}
