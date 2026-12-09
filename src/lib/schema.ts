import { query, execute } from "./db";

/**
 * Migrations automatiques et idempotentes.
 *
 * Les colonnes ajoutées pour « Maisons à louer » (et le compteur de vues)
 * sont créées au premier besoin si elles manquent : aucune commande à
 * lancer à la main après le déploiement. `npm run db:migrate` fait la même
 * chose depuis un terminal.
 */
export const PROPERTY_MIGRATIONS: { column: string; ddl: string }[] = [
  { column: "living_rooms", ddl: "ADD COLUMN `living_rooms` TINYINT UNSIGNED NULL AFTER `bathrooms`" },
  { column: "furnished", ddl: "ADD COLUMN `furnished` TINYINT(1) NOT NULL DEFAULT 0" },
  { column: "rent_period", ddl: "ADD COLUMN `rent_period` ENUM('mois','an','jour') NOT NULL DEFAULT 'mois'" },
  { column: "deposit_months", ddl: "ADD COLUMN `deposit_months` TINYINT UNSIGNED NULL" },
  { column: "advance_months", ddl: "ADD COLUMN `advance_months` TINYINT UNSIGNED NULL" },
  { column: "agency_fee_months", ddl: "ADD COLUMN `agency_fee_months` TINYINT UNSIGNED NULL" },
  { column: "available_from", ddl: "ADD COLUMN `available_from` DATE NULL" },
  { column: "views", ddl: "ADD COLUMN `views` INT UNSIGNED NOT NULL DEFAULT 0" },
];

export const ADMIN_MIGRATIONS: { column: string; ddl: string }[] = [
  // Incrémenté à chaque changement de mot de passe / désactivation :
  // invalide immédiatement les sessions ouvertes du compte.
  { column: "session_version", ddl: "ADD COLUMN `session_version` INT UNSIGNED NOT NULL DEFAULT 0" },
];

declare global {
  // eslint-disable-next-line no-var
  var __schemaReady: Promise<void> | undefined;
}

async function migrateTable(table: string, migrations: { column: string; ddl: string }[]) {
  const rows = await query<{ COLUMN_NAME: string }>(
    "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?",
    [table]
  );
  if (rows.length === 0) return; // table absente : `npm run db:init` d'abord
  const existing = new Set(rows.map((r) => r.COLUMN_NAME));
  for (const m of migrations) {
    if (existing.has(m.column)) continue;
    try {
      await execute(`ALTER TABLE \`${table}\` ${m.ddl}`);
    } catch (error: any) {
      // Une autre instance a pu ajouter la colonne en parallèle.
      if (error?.code !== "ER_DUP_FIELDNAME") throw error;
    }
  }
}

async function migrate() {
  await migrateTable("properties", PROPERTY_MIGRATIONS);
  await migrateTable("admin_users", ADMIN_MIGRATIONS);
}

/** À appeler avant toute requête qui lit/écrit les nouvelles colonnes. */
export function ensureSchema(): Promise<void> {
  if (!global.__schemaReady) {
    global.__schemaReady = migrate().catch((error) => {
      global.__schemaReady = undefined; // on retentera au prochain appel
      throw error;
    });
  }
  return global.__schemaReady;
}
