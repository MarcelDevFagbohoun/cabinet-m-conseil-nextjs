/**
 * Ajoute les colonnes manquantes (Maisons à louer, compteur de vues) sur une
 * base déjà en service. Idempotent : peut être relancé sans risque.
 * Usage : npm run db:migrate
 *
 * Le site applique aussi ces migrations tout seul au premier besoin
 * (src/lib/schema.ts) ; ce script sert à le faire explicitement.
 */
import fs from "node:fs";
import mysql from "mysql2/promise";

loadEnv();

const MIGRATIONS = [
  ["living_rooms", "ADD COLUMN `living_rooms` TINYINT UNSIGNED NULL AFTER `bathrooms`"],
  ["furnished", "ADD COLUMN `furnished` TINYINT(1) NOT NULL DEFAULT 0"],
  ["rent_period", "ADD COLUMN `rent_period` ENUM('mois','an','jour') NOT NULL DEFAULT 'mois'"],
  ["deposit_months", "ADD COLUMN `deposit_months` TINYINT UNSIGNED NULL"],
  ["advance_months", "ADD COLUMN `advance_months` TINYINT UNSIGNED NULL"],
  ["agency_fee_months", "ADD COLUMN `agency_fee_months` TINYINT UNSIGNED NULL"],
  ["available_from", "ADD COLUMN `available_from` DATE NULL"],
  ["views", "ADD COLUMN `views` INT UNSIGNED NOT NULL DEFAULT 0"],
];

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : undefined,
});

const [rows] = await connection.execute(
  "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'properties'"
);
const existing = new Set(rows.map((r) => r.COLUMN_NAME));
let added = 0;
for (const [column, ddl] of MIGRATIONS) {
  if (existing.has(column)) continue;
  await connection.query(`ALTER TABLE properties ${ddl}`);
  console.log(`  + properties.${column}`);
  added++;
}
const [adminCols] = await connection.execute(
  "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'admin_users'"
);
if (!adminCols.some((r) => r.COLUMN_NAME === "session_version")) {
  await connection.query(
    "ALTER TABLE admin_users ADD COLUMN `session_version` INT UNSIGNED NOT NULL DEFAULT 0"
  );
  console.log("  + admin_users.session_version");
  added++;
}
await connection.end();
console.log(added ? `✅ ${added} colonne(s) ajoutée(s).` : "✅ Base déjà à jour.");

function loadEnv() {
  const file = fs.existsSync(".env.local") ? ".env.local" : ".env";
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
