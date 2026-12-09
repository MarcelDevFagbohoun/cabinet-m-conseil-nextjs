import Image from "next/image";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import PropertyRowActions from "@/components/admin/PropertyRowActions";
import PropertyPlaceholder from "@/components/PropertyPlaceholder";
import { EyeIcon, ExternalIcon } from "@/components/Icons";
import { requireAdminPage } from "@/lib/session";
import { listProperties } from "@/lib/queries";
import { ensureSchema } from "@/lib/schema";
import { formatPrice, formatRent, PROPERTY_TYPES } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

type SP = { q?: string; page?: string; transaction?: string; type?: string; status?: string; published?: string };

export default async function AdminPropertiesPage({ searchParams }: { searchParams: SP }) {
  const session = await requireAdminPage();

  const q = (searchParams.q ?? "").trim();
  const page = Math.max(Number(searchParams.page) || 1, 1);
  const transaction = ["vente", "location"].includes(searchParams.transaction ?? "") ? searchParams.transaction : undefined;
  const type = PROPERTY_TYPES.some((t) => t.value === searchParams.type) ? searchParams.type : undefined;
  const status = ["disponible", "reserve", "vendu", "loue"].includes(searchParams.status ?? "") ? searchParams.status : undefined;
  const published = searchParams.published === "1" || searchParams.published === "0" ? searchParams.published : undefined;
  const isRentals = transaction === "location";

  let rows: Awaited<ReturnType<typeof listProperties>> = [];
  let dbError = false;
  try {
    await ensureSchema();
    rows = await listProperties({
      includeUnpublished: true,
      q: q || undefined,
      transaction,
      type,
      status,
      published,
      limit: PAGE_SIZE + 1,
      offset: (page - 1) * PAGE_SIZE,
    });
  } catch (error) {
    console.error(error);
    dbError = true;
  }

  const hasNext = rows.length > PAGE_SIZE;
  const properties = rows.slice(0, PAGE_SIZE);
  const base = { ...(q ? { q } : {}), ...(transaction ? { transaction } : {}), ...(type ? { type } : {}), ...(status ? { status } : {}), ...(published ? { published } : {}) };
  const pageHref = (p: number) => `/gestion-9f2a7c/biens?${new URLSearchParams({ ...base, page: String(p) })}`;
  const newHref = isRentals ? "/gestion-9f2a7c/biens/nouveau?transaction=location&type=maison" : "/gestion-9f2a7c/biens/nouveau";

  return (
    <AdminShell userName={session.name} role={session.role}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl text-ink">{isRentals ? "Maisons à louer" : "Biens immobiliers"}</h1>
          <p className="mt-1 text-sm text-ink-dim">
            {isRentals
              ? "Logements affichés dans le menu « Maisons à louer » du site."
              : "Tous les biens : ventes, locations et parcelles."}
          </p>
        </div>
        <Link href={newHref} className="btn-brand">
          + {isRentals ? "Ajouter un logement" : "Ajouter un bien"}
        </Link>
      </div>

      <form method="get" className="card mt-6 grid gap-3 rounded-xl p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]">
        <input name="q" defaultValue={q} placeholder="Titre, ville, quartier…" className="field" aria-label="Rechercher" />
        <select name="transaction" defaultValue={transaction ?? ""} className="field" aria-label="Transaction">
          <option value="">Vente et location</option>
          <option value="location">À louer</option>
          <option value="vente">À vendre</option>
        </select>
        <select name="type" defaultValue={type ?? ""} className="field" aria-label="Type">
          <option value="">Tous les types</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <select name="status" defaultValue={status ?? ""} className="field" aria-label="Statut">
          <option value="">Tous les statuts</option>
          <option value="disponible">Disponible</option>
          <option value="reserve">Réservé</option>
          <option value="loue">Loué</option>
          <option value="vendu">Vendu</option>
        </select>
        <select name="published" defaultValue={published ?? ""} className="field" aria-label="Publication">
          <option value="">En ligne + brouillons</option>
          <option value="1">En ligne</option>
          <option value="0">Brouillons</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="btn-dark !py-2.5">Filtrer</button>
          {Object.keys(base).length > 0 && (
            <Link href="/gestion-9f2a7c/biens" className="btn-ghost !py-2.5">×</Link>
          )}
        </div>
      </form>

      {dbError && (
        <p className="mt-6 rounded-lg border border-wine/30 bg-wine/5 p-4 text-sm text-wine">
          Impossible de charger les biens : vérifiez la connexion à la base de données.
        </p>
      )}

      <ul className="mt-6 space-y-3" data-stagger>
        {properties.map((p) => {
          const price = p.price_on_request
            ? "Sur demande"
            : p.transaction === "location"
              ? formatRent(p.price, p.price_unit, p.rent_period)
              : formatPrice(p.price, p.price_unit);
          return (
            <li key={p.id} className="card flex flex-col gap-4 rounded-xl p-3 sm:flex-row sm:items-center sm:p-4">
              <Link href={`/gestion-9f2a7c/biens/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-bg-alt">
                  {p.cover_image ? (
                    <Image src={p.cover_image} alt="" fill sizes="96px" className="object-cover" />
                  ) : (
                    <PropertyPlaceholder type={p.type} label="" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink hover:text-brand">{p.title}</span>
                  <span className="mt-0.5 block text-xs text-ink-faint">
                    {PROPERTY_TYPES.find((t) => t.value === p.type)?.label} ·{" "}
                    {p.transaction === "location" ? "À louer" : "À vendre"}
                    {p.city ? ` · ${[p.district, p.city].filter(Boolean).join(", ")}` : ""}
                  </span>
                  <span className="mt-1 flex items-center gap-3 text-xs">
                    <strong className="text-brand">{price}</strong>
                    <span className="inline-flex items-center gap-1 text-ink-faint">
                      <EyeIcon className="h-3.5 w-3.5" /> {p.views ?? 0}
                    </span>
                  </span>
                </span>
              </Link>
              <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3 sm:border-0 sm:pt-0">
                <PropertyRowActions
                  key={`${p.id}-${p.is_published}-${p.is_featured}-${p.status}`}
                  id={p.id}
                  isPublished={Boolean(p.is_published)}
                  isFeatured={Boolean(p.is_featured)}
                  status={p.status}
                />
                {p.is_published ? (
                  <a
                    href={`/biens-immobiliers/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-8 w-8 place-items-center rounded-full border border-line-strong text-ink-faint hover:text-brand"
                    title="Voir sur le site"
                    aria-label="Voir sur le site"
                  >
                    <ExternalIcon className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}

        {!dbError && properties.length === 0 && (
          <li className="card rounded-xl p-10 text-center">
            <p className="font-semibold text-ink">
              {Object.keys(base).length ? "Aucun bien ne correspond à ces filtres." : "Aucun bien pour le moment."}
            </p>
            <Link href={newHref} className="btn-brand mt-4">
              + {isRentals ? "Ajouter le premier logement" : "Ajouter un bien"}
            </Link>
          </li>
        )}
      </ul>

      {(page > 1 || hasNext) && (
        <div className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={pageHref(page - 1)} className="btn-ghost !py-2">← Précédent</Link> : <span />}
          <span className="text-ink-faint">Page {page}</span>
          {hasNext ? <Link href={pageHref(page + 1)} className="btn-ghost !py-2">Suivant →</Link> : <span />}
        </div>
      )}
    </AdminShell>
  );
}
