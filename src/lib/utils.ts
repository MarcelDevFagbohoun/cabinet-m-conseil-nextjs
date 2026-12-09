export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

export function formatPrice(price: number | string | null, unit = "FCFA") {
  if (price === null || price === undefined || price === "") return "Prix sur demande";
  const value = typeof price === "string" ? Number(price) : price;
  if (!Number.isFinite(value)) return "Prix sur demande";
  return `${new Intl.NumberFormat("fr-FR").format(value)} ${unit}`;
}

export function formatArea(area: number | string | null) {
  if (area === null || area === undefined || area === "") return null;
  const value = typeof area === "string" ? Number(area) : area;
  if (!Number.isFinite(value)) return null;
  return `${new Intl.NumberFormat("fr-FR").format(value)} m²`;
}

export function formatDate(date: Date | string | null) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(d);
}

export const PROPERTY_TYPES = [
  { value: "parcelle", label: "Parcelle / terrain" },
  { value: "maison", label: "Maison / villa" },
  { value: "appartement", label: "Appartement" },
  { value: "immeuble", label: "Immeuble" },
  { value: "bureau", label: "Bureau / local" },
  { value: "autre", label: "Autre" },
] as const;

export const PROPERTY_STATUS = [
  { value: "disponible", label: "Disponible" },
  { value: "reserve", label: "Réservé" },
  { value: "vendu", label: "Vendu" },
  { value: "loue", label: "Loué" },
] as const;

export const DOC_TYPES = [
  { value: "titre_foncier", label: "Titre foncier" },
  { value: "plan", label: "Plan / levé topographique" },
  { value: "convention", label: "Convention de vente" },
  { value: "attestation", label: "Attestation" },
  { value: "autre", label: "Autre document" },
] as const;

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export const RENT_PERIODS = [
  { value: "mois", label: "par mois", short: "/ mois" },
  { value: "an", label: "par an", short: "/ an" },
  { value: "jour", label: "par jour", short: "/ jour" },
] as const;

/** Loyer + période (« 150 000 FCFA / mois »). */
export function formatRent(
  price: number | string | null,
  unit = "FCFA",
  period: string | null | undefined = "mois"
) {
  const base = formatPrice(price, unit);
  if (base === "Prix sur demande") return "Loyer sur demande";
  const short = RENT_PERIODS.find((p) => p.value === period)?.short ?? "/ mois";
  return `${base} ${short}`;
}

/** « Disponible immédiatement » / « Disponible le 1 février 2027 ». */
export function formatAvailability(date: Date | string | null | undefined) {
  if (!date) return "Disponible immédiatement";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime()) || d.getTime() <= Date.now()) return "Disponible immédiatement";
  return `Disponible le ${new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(d)}`;
}

/** Valeur AAAA-MM-JJ pour un <input type="date">. */
export function toDateInput(date: Date | string | null | undefined) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

/** Résumé local « 3 ch. · 1 salon » à la béninoise. */
export function roomsSummary(p: { bedrooms?: number | null; living_rooms?: number | null }) {
  const parts: string[] = [];
  if (p.bedrooms) parts.push(`${p.bedrooms} chambre${p.bedrooms > 1 ? "s" : ""}`);
  if (p.living_rooms) parts.push(`${p.living_rooms} salon${p.living_rooms > 1 ? "s" : ""}`);
  return parts.join(" · ");
}

/** URL absolue (les images Vercel Blob sont déjà absolues). */
export function absoluteUrl(url: string | null | undefined, base: string) {
  if (!url) return undefined;
  return /^https?:\/\//.test(url) ? url : `${base}${url.startsWith("/") ? "" : "/"}${url}`;
}
