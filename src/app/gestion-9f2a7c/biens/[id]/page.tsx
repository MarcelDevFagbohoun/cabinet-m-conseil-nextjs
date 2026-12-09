import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import PropertyForm from "@/components/admin/PropertyForm";
import { requireAdminPage } from "@/lib/session";
import { getPropertyById } from "@/lib/queries";
import { ensureSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default async function AdminPropertyEditPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { transaction?: string; type?: string };
}) {
  const session = await requireAdminPage();

  const isNew = params.id === "nouveau";
  const property = isNew
    ? undefined
    : await ensureSchema()
        .then(() => getPropertyById(Number(params.id)))
        .catch(() => null);
  if (!isNew && !property) notFound();

  return (
    <AdminShell userName={session.name} role={session.role}>
      <h1 className="text-3xl text-ink">
        {isNew
          ? searchParams.transaction === "location"
            ? "Ajouter un logement à louer"
            : "Ajouter un bien immobilier"
          : `Modifier : ${property!.title}`}
      </h1>
      <p className="mt-1 text-sm text-ink-dim">
        Renseignez les informations, ajoutez les photos et les documents, puis publiez.
      </p>

      <div className="mt-8">
        <PropertyForm property={property ?? undefined} preset={isNew ? searchParams : undefined} />
      </div>
    </AdminShell>
  );
}
