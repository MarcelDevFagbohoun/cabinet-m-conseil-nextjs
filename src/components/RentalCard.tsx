import Image from "next/image";
import Link from "next/link";
import type { Property } from "@/lib/types";
import { waLink } from "@/lib/site";
import { formatArea, formatAvailability, formatRent, PROPERTY_TYPES } from "@/lib/utils";
import PropertyPlaceholder from "./PropertyPlaceholder";
import { statusLabels, statusStyles } from "./PropertyCard";
import { AreaIcon, ArrowIcon, BathIcon, BedIcon, CalendarIcon, PinIcon, SofaIcon, WhatsAppIcon } from "./Icons";

/** Carte détaillée d'un logement à louer (page « Maisons à louer »). */
export default function RentalCard({ property }: { property: Property }) {
  const typeLabel = PROPERTY_TYPES.find((t) => t.value === property.type)?.label ?? property.type;
  const area = formatArea(property.area_sqm);
  const location = [property.district, property.city].filter(Boolean).join(", ");
  const rent = property.price_on_request
    ? "Loyer sur demande"
    : formatRent(property.price, property.price_unit, property.rent_period);
  const [amount, period] = rent.includes(" / ") ? rent.split(" / ") : [rent, ""];
  const available = property.status === "disponible";

  const conditions = [
    property.deposit_months ? `Caution ${property.deposit_months} mois` : null,
    property.advance_months ? `Avance ${property.advance_months} mois` : null,
    property.agency_fee_months ? `Frais d'agence ${property.agency_fee_months} mois` : null,
  ].filter(Boolean) as string[];

  const visitMessage = `Bonjour Cabinet M Conseils, je souhaite visiter le logement « ${property.title} »${
    location ? ` (${location})` : ""
  }. Quand serait-il possible ?`;

  return (
    <article className="tilt spotlight group h-full rounded-xl">
      <div className="card flex h-full flex-col overflow-hidden rounded-xl transition-colors hover:border-brand-light/30">
        <Link href={`/biens-immobiliers/${property.slug}`} className="relative block aspect-[16/11] overflow-hidden bg-bg-alt">
          {property.cover_image ? (
            <Image
              src={property.cover_image}
              alt={property.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
              className="object-cover transition duration-[1200ms] ease-out group-hover:scale-110"
            />
          ) : (
            <PropertyPlaceholder type={property.type} label="" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark/80 via-dark/10 to-transparent" />

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className={`badge backdrop-blur ${statusStyles[property.status] ?? ""}`}>
              {available && <span className="ping-dot h-1.5 w-1.5 rounded-full bg-white" />}
              {statusLabels[property.status] ?? property.status}
            </span>
            {property.furnished ? <span className="badge bg-white/90 text-brand backdrop-blur">Meublé</span> : null}
            {property.is_featured ? <span className="badge bg-brand-gradient text-white">★ Coup de cœur</span> : null}
          </div>

          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3 text-white">
            <p className="font-display leading-none">
              <span className="text-2xl font-extrabold sm:text-[26px]">{amount}</span>
              {period && <span className="ml-1 text-sm font-semibold text-on-dark-dim">/ {period}</span>}
            </p>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
              {typeLabel}
            </span>
          </div>
        </Link>

        <div className="relative z-[2] flex flex-1 flex-col p-5">
          <h3 className="line-clamp-2 text-[17px] leading-snug text-ink">
            <Link href={`/biens-immobiliers/${property.slug}`} className="hover:text-brand">
              {property.title}
            </Link>
          </h3>
          {location && (
            <p className="mt-1.5 flex items-center gap-1 text-sm text-ink-faint">
              <PinIcon className="h-4 w-4 shrink-0 text-brand-light" />
              <span className="line-clamp-1">{location}</span>
            </p>
          )}

          <ul className="mt-4 grid grid-cols-4 gap-2 text-center">
            {[
              { icon: BedIcon, v: property.bedrooms, l: "ch." },
              { icon: SofaIcon, v: property.living_rooms, l: "salon" },
              { icon: BathIcon, v: property.bathrooms, l: "douche" },
              { icon: AreaIcon, v: area ? area.replace(" m²", "") : null, l: "m²" },
            ].map((spec) => (
              <li key={spec.l} className="rounded-md bg-bg px-1 py-2">
                <spec.icon className="mx-auto h-4 w-4 text-brand" />
                <span className="mt-1 block text-xs font-bold text-ink">{spec.v ?? "–"}</span>
                <span className="block text-[10px] text-ink-faint">{spec.l}</span>
              </li>
            ))}
          </ul>

          {conditions.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-1.5">
              {conditions.map((c) => (
                <span key={c} className="rounded-full border border-brand/15 bg-brand/[0.05] px-2.5 py-1 text-[11px] font-semibold text-brand">
                  {c}
                </span>
              ))}
            </p>
          )}

          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-ink-dim">
            <CalendarIcon className="h-4 w-4 text-brand-light" />
            {available ? formatAvailability(property.available_from) : statusLabels[property.status]}
          </p>

          <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
            <Link href={`/biens-immobiliers/${property.slug}`} className="btn-ghost !px-3 !py-2.5 text-xs">
              Détails <ArrowIcon className="h-3.5 w-3.5" />
            </Link>
            <a
              href={waLink(visitMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp !px-3 !py-2.5 text-xs"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" /> Visiter
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
