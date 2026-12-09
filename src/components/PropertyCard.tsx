import Image from "next/image";
import Link from "next/link";
import type { Property } from "@/lib/types";
import { formatArea, formatPrice, formatRent, PROPERTY_TYPES } from "@/lib/utils";
import PropertyPlaceholder from "./PropertyPlaceholder";
import { AreaIcon, ArrowIcon, BedIcon, PinIcon } from "./Icons";

export const statusStyles: Record<string, string> = {
  disponible: "bg-emerald-500/90 text-white",
  reserve: "bg-amber-500/90 text-white",
  vendu: "bg-slate-700/90 text-white",
  loue: "bg-slate-700/90 text-white",
};

export const statusLabels: Record<string, string> = {
  disponible: "Disponible",
  reserve: "Réservé",
  vendu: "Vendu",
  loue: "Loué",
};

export default function PropertyCard({ property }: { property: Property; index?: number }) {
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

  return (
    <article className="tilt spotlight group h-full rounded-lg">
      <Link
        href={`/biens-immobiliers/${property.slug}`}
        className="card flex h-full flex-col overflow-hidden outline-none transition-colors hover:border-brand-light/30"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-bg-alt">
          {property.cover_image ? (
            <Image
              src={property.cover_image}
              alt={property.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 45vw, 380px"
              className="object-cover transition duration-[1200ms] ease-out group-hover:scale-110"
            />
          ) : (
            <PropertyPlaceholder type={property.type} />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark/50 via-transparent to-transparent opacity-80" />
          <span className="badge absolute left-2 top-2 bg-white/90 px-2 py-0.5 text-[9px] text-brand backdrop-blur sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-[11px]">
            {isRental ? "À louer" : "À vendre"}
          </span>
          <span
            className={`badge absolute right-2 top-2 hidden px-2 py-0.5 text-[9px] backdrop-blur sm:right-3 sm:top-3 sm:inline-flex sm:px-3 sm:py-1 sm:text-[11px] ${
              statusStyles[property.status] ?? ""
            }`}
          >
            {statusLabels[property.status] ?? property.status}
          </span>
          {property.is_featured ? (
            <span className="badge absolute bottom-2 left-2 bg-brand-gradient px-2 py-0.5 text-[9px] text-white sm:bottom-3 sm:left-3 sm:px-3 sm:py-1 sm:text-[10px]">
              ★ À la une
            </span>
          ) : null}
        </div>

        <div className="relative z-[2] flex flex-1 flex-col p-3.5 sm:p-6">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-brand-light sm:text-[11px]">{typeLabel}</p>
          <h3 className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-ink sm:mt-2 sm:text-[17px]">{property.title}</h3>
          {location && (
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-ink-faint sm:text-sm">
              <PinIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{location}</span>
            </p>
          )}
          {property.excerpt && (
            <p className="mt-3 hidden line-clamp-2 text-sm leading-relaxed text-ink-dim sm:block">{property.excerpt}</p>
          )}

          <div className="mt-3 flex flex-col gap-1.5 border-t border-line pt-3 sm:mt-auto sm:flex-row sm:items-center sm:justify-between sm:pt-4">
            <p className="font-display text-[13px] font-bold text-brand sm:text-[17px]">{price}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-ink-faint sm:text-xs">
              {property.bedrooms ? (
                <span className="inline-flex items-center gap-1">
                  <BedIcon className="h-3.5 w-3.5" />
                  {property.bedrooms}
                </span>
              ) : null}
              {area && (
                <span className="inline-flex items-center gap-1">
                  <AreaIcon className="h-3.5 w-3.5" />
                  {area}
                </span>
              )}
              <ArrowIcon className="hidden h-4 w-4 -translate-x-2 text-brand-light opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block" />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
