import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { transaction } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";
import { getPropertyById } from "@/lib/queries";
import { PROPERTY_COLUMNS, uniquePropertySlug } from "@/lib/properties";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Duplique un bien (photos et documents compris) en brouillon : pratique pour
 * publier plusieurs logements similaires d'un même immeuble.
 */
export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  }

  await ensureSchema();
  const source = await getPropertyById(id);
  if (!source) return NextResponse.json({ error: "Bien introuvable." }, { status: 404 });

  const slug = await uniquePropertySlug(`${source.slug}-copie`);
  const row = source as unknown as Record<string, unknown>;
  const values = PROPERTY_COLUMNS.map((column) => {
    if (column === "slug") return slug;
    if (column === "title") return `${source.title} (copie)`.slice(0, 190);
    if (column === "is_published" || column === "is_featured") return 0;
    if (column === "status") return "disponible";
    if (column === "amenities") return JSON.stringify(source.amenities ?? []);
    const value = row[column];
    return value === undefined ? null : value;
  });

  const newId = await transaction(async (conn) => {
    const columns = PROPERTY_COLUMNS.map((c) => `\`${c}\``).join(", ");
    const placeholders = PROPERTY_COLUMNS.map(() => "?").join(", ");
    const [result] = await conn.execute(
      `INSERT INTO properties (${columns}, created_by) VALUES (${placeholders}, ?)`,
      [...(values as any[]), Number(guard.session.sub)]
    );
    const insertedId = (result as { insertId: number }).insertId;
    for (const image of source.images) {
      await conn.execute(
        "INSERT INTO property_images (property_id, url, alt, position) VALUES (?,?,?,?)",
        [insertedId, image.url, image.alt, image.position]
      );
    }
    for (const doc of source.documents) {
      await conn.execute(
        "INSERT INTO property_documents (property_id, label, doc_type, url, is_public) VALUES (?,?,?,?,?)",
        [insertedId, doc.label, doc.doc_type, doc.url, doc.is_public]
      );
    }
    return insertedId;
  });

  return NextResponse.json({ ok: true, id: newId }, { status: 201 });
}
