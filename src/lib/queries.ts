import { execute, query, queryOne } from "./db";
import { ensureSchema } from "./schema";
import type { Post, PropertyFull, Property, PropertyDocument, PropertyImage } from "./types";

function parseAmenities<T extends { amenities: any }>(row: T): T {
  if (typeof row.amenities === "string") {
    try {
      row.amenities = JSON.parse(row.amenities);
    } catch {
      row.amenities = [];
    }
  }
  return row;
}

/* ------------------------------ Biens ------------------------------ */

export type PropertyFilters = {
  type?: string;
  transaction?: string;
  city?: string;
  status?: string;
  q?: string;
  includeUnpublished?: boolean;
  published?: "1" | "0";
  limit?: number;
  offset?: number;
};

export async function listProperties(filters: PropertyFilters = {}) {
  const where: string[] = [];
  const params: any[] = [];

  if (!filters.includeUnpublished) where.push("is_published = 1");
  if (filters.published === "1" || filters.published === "0") {
    where.push("is_published = ?");
    params.push(Number(filters.published));
  }
  if (filters.type) {
    where.push("type = ?");
    params.push(filters.type);
  }
  if (filters.transaction) {
    where.push("`transaction` = ?");
    params.push(filters.transaction);
  }
  if (filters.status) {
    where.push("status = ?");
    params.push(filters.status);
  }
  if (filters.city) {
    where.push("city = ?");
    params.push(filters.city);
  }
  const q = filters.q?.trim();
  if (q) {
    where.push(
      "(title LIKE ? OR excerpt LIKE ? OR description LIKE ? OR city LIKE ? OR district LIKE ?)"
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }

  const limit = Math.min(Math.max(filters.limit ?? 24, 1), 60);
  const offset = Math.max(filters.offset ?? 0, 0);

  const rows = await query<Property>(
    `SELECT * FROM properties
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY is_featured DESC, created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  return rows.map(parseAmenities);
}

export async function countProperties(filters: PropertyFilters = {}) {
  const row = await queryOne<{ total: number }>(
    `SELECT COUNT(*) AS total FROM properties ${filters.includeUnpublished ? "" : "WHERE is_published = 1"}`
  );
  return row?.total ?? 0;
}

export async function listPropertyCities() {
  const rows = await query<{ city: string }>(
    "SELECT DISTINCT city FROM properties WHERE is_published = 1 AND city IS NOT NULL ORDER BY city"
  );
  return rows.map((r) => r.city);
}

export async function getPropertyBySlug(slug: string, includeUnpublished = false) {
  const property = await queryOne<Property>(
    `SELECT * FROM properties WHERE slug = ? ${includeUnpublished ? "" : "AND is_published = 1"} LIMIT 1`,
    [slug]
  );
  if (!property) return null;
  return hydrateProperty(parseAmenities(property), includeUnpublished);
}

export async function getPropertyById(id: number) {
  const property = await queryOne<Property>("SELECT * FROM properties WHERE id = ? LIMIT 1", [id]);
  if (!property) return null;
  return hydrateProperty(parseAmenities(property), true);
}

async function hydrateProperty(property: Property, includePrivateDocs: boolean): Promise<PropertyFull> {
  const [images, documents] = await Promise.all([
    query<PropertyImage>(
      "SELECT * FROM property_images WHERE property_id = ? ORDER BY position ASC, id ASC",
      [property.id]
    ),
    query<PropertyDocument>(
      `SELECT * FROM property_documents WHERE property_id = ? ${
        includePrivateDocs ? "" : "AND is_public = 1"
      } ORDER BY id ASC`,
      [property.id]
    ),
  ]);
  return { ...property, images, documents };
}

export async function listAllPropertySlugs() {
  return query<{ slug: string; updated_at: string }>(
    "SELECT slug, updated_at FROM properties WHERE is_published = 1"
  );
}

/* -------------------------- Maisons à louer ------------------------- */

/** Types proposés dans le menu « Maisons à louer » (hors terrains). */
export const RENTAL_TYPES = ["maison", "appartement", "immeuble", "bureau", "autre"] as const;

export type RentalFilters = {
  type?: string;
  city?: string;
  district?: string;
  bedrooms?: number;
  maxRent?: number;
  furnished?: boolean;
  available?: boolean;
  sort?: "recent" | "prix-asc" | "prix-desc";
  q?: string;
  limit?: number;
  offset?: number;
};

export async function listRentals(filters: RentalFilters = {}) {
  await ensureSchema();
  const where = ["is_published = 1", "`transaction` = 'location'", "type <> 'parcelle'"];
  const params: any[] = [];

  if (filters.type && (RENTAL_TYPES as readonly string[]).includes(filters.type)) {
    where.push("type = ?");
    params.push(filters.type);
  }
  if (filters.city) {
    where.push("city = ?");
    params.push(filters.city);
  }
  if (filters.district) {
    where.push("district = ?");
    params.push(filters.district);
  }
  if (filters.bedrooms && filters.bedrooms > 0) {
    where.push("bedrooms >= ?");
    params.push(filters.bedrooms);
  }
  if (filters.maxRent && filters.maxRent > 0) {
    where.push("(price IS NULL OR price <= ?)");
    params.push(filters.maxRent);
  }
  if (filters.furnished) where.push("furnished = 1");
  if (filters.available) where.push("status = 'disponible'");
  const q = filters.q?.trim();
  if (q) {
    where.push("(title LIKE ? OR excerpt LIKE ? OR city LIKE ? OR district LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }

  const order =
    filters.sort === "prix-asc"
      ? "price IS NULL, price ASC"
      : filters.sort === "prix-desc"
        ? "price DESC"
        : "FIELD(status,'disponible','reserve','loue','vendu'), is_featured DESC, created_at DESC";

  const limit = Math.min(Math.max(filters.limit ?? 24, 1), 60);
  const offset = Math.max(filters.offset ?? 0, 0);

  const [rows, total] = await Promise.all([
    query<Property>(
      `SELECT * FROM properties WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT ${limit} OFFSET ${offset}`,
      params
    ),
    queryOne<{ n: number }>(`SELECT COUNT(*) AS n FROM properties WHERE ${where.join(" AND ")}`, params),
  ]);
  return { rows: rows.map(parseAmenities), total: Number(total?.n ?? 0) };
}

/** Villes et quartiers disponibles pour les filtres de location. */
export async function listRentalLocations() {
  const rows = await query<{ city: string | null; district: string | null; n: number }>(
    `SELECT city, district, COUNT(*) AS n FROM properties
     WHERE is_published = 1 AND \`transaction\` = 'location' AND type <> 'parcelle'
     GROUP BY city, district ORDER BY city, district`
  );
  const cities = Array.from(new Set(rows.map((r) => r.city).filter(Boolean))) as string[];
  const districts = Array.from(new Set(rows.map((r) => r.district).filter(Boolean))) as string[];
  return { cities, districts };
}

export async function getRentalStats() {
  await ensureSchema();
  const row = await queryOne<{ total: number; available: number; minPrice: number | null; cities: number }>(
    `SELECT COUNT(*) AS total,
            SUM(status = 'disponible') AS available,
            MIN(CASE WHEN price > 0 THEN price END) AS minPrice,
            COUNT(DISTINCT city) AS cities
     FROM properties
     WHERE is_published = 1 AND \`transaction\` = 'location' AND type <> 'parcelle'`
  );
  return {
    total: Number(row?.total ?? 0),
    available: Number(row?.available ?? 0),
    minPrice: row?.minPrice ? Number(row.minPrice) : null,
    cities: Number(row?.cities ?? 0),
  };
}

/** Compte une consultation de fiche (silencieux en cas d'échec). */
export async function incrementPropertyViews(id: number) {
  try {
    await ensureSchema();
    await execute("UPDATE properties SET views = views + 1 WHERE id = ?", [id]);
  } catch {
    /* jamais bloquant */
  }
}

/* ------------------------------ Blog ------------------------------ */

export async function listPosts(
  options: { includeUnpublished?: boolean; limit?: number; offset?: number; q?: string } = {}
) {
  const limit = Math.min(Math.max(options.limit ?? 30, 1), 60);
  const offset = Math.max(options.offset ?? 0, 0);

  const where: string[] = [];
  const params: any[] = [];
  if (!options.includeUnpublished) where.push("is_published = 1");
  if (options.q) {
    where.push("(title LIKE ? OR excerpt LIKE ? OR category LIKE ?)");
    const like = `%${options.q}%`;
    params.push(like, like, like);
  }

  return query<Post>(
    `SELECT id, slug, title, category, excerpt, cover_image, is_published, published_at, created_at, updated_at, '' AS content, meta_title, meta_description
     FROM posts
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY COALESCE(published_at, created_at) DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
}

export async function getPostBySlug(slug: string, includeUnpublished = false) {
  return queryOne<Post>(
    `SELECT * FROM posts WHERE slug = ? ${includeUnpublished ? "" : "AND is_published = 1"} LIMIT 1`,
    [slug]
  );
}

export async function getPostById(id: number) {
  return queryOne<Post>("SELECT * FROM posts WHERE id = ? LIMIT 1", [id]);
}

export async function listAllPostSlugs() {
  return query<{ slug: string; updated_at: string }>(
    "SELECT slug, updated_at FROM posts WHERE is_published = 1"
  );
}

/* --------------------------- Statistiques -------------------------- */

export async function getAdminStats() {
  await ensureSchema().catch(() => undefined);
  const [counts, posts, messages, recentMessages, recentProperties, topViewed] = await Promise.all([
    queryOne<any>(
      `SELECT COUNT(*) AS total,
              SUM(is_published = 1) AS published,
              SUM(\`transaction\` = 'location' AND type <> 'parcelle') AS rentals,
              SUM(\`transaction\` = 'location' AND type <> 'parcelle' AND status = 'disponible' AND is_published = 1) AS rentalsAvailable,
              SUM(\`transaction\` = 'vente') AS sales,
              SUM(status IN ('vendu','loue')) AS closed
       FROM properties`
    ),
    queryOne<{ n: number }>("SELECT COUNT(*) AS n FROM posts"),
    queryOne<{ total: number; unread: number; week: number }>(
      `SELECT COUNT(*) AS total, SUM(is_read = 0) AS unread,
              SUM(created_at >= NOW() - INTERVAL 7 DAY) AS week
       FROM contact_messages`
    ),
    query<{ id: number; name: string; subject: string | null; message: string; is_read: number; created_at: string }>(
      "SELECT id, name, subject, message, is_read, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 5"
    ),
    query<Property>(
      "SELECT id, slug, title, type, `transaction`, status, price, price_unit, cover_image, is_published, updated_at FROM properties ORDER BY updated_at DESC LIMIT 5"
    ),
    query<{ id: number; title: string; slug: string; views: number }>(
      "SELECT id, title, slug, views FROM properties WHERE views > 0 ORDER BY views DESC LIMIT 5"
    ).catch(() => []),
  ]);
  const n = (v: unknown) => Number(v ?? 0);
  return {
    properties: n(counts?.total),
    publishedProperties: n(counts?.published),
    rentals: n(counts?.rentals),
    rentalsAvailable: n(counts?.rentalsAvailable),
    sales: n(counts?.sales),
    closed: n(counts?.closed),
    posts: n(posts?.n),
    messages: n(messages?.total),
    unreadMessages: n(messages?.unread),
    messagesWeek: n(messages?.week),
    recentMessages,
    recentProperties,
    topViewed,
  };
}
