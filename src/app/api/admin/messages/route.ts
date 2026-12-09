import { NextResponse } from "next/server";
import { execute, queryOne } from "@/lib/db";
import { requireAdmin } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Marque tous les messages comme lus. */
export async function PATCH() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  await execute("UPDATE contact_messages SET is_read = 1 WHERE is_read = 0");
  return NextResponse.json({ ok: true });
}

/** Nombre de messages non lus (pastille du menu). */
export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const row = await queryOne<{ n: number }>("SELECT COUNT(*) AS n FROM contact_messages WHERE is_read = 0").catch(
    () => null
  );
  return NextResponse.json({ unread: Number(row?.n ?? 0) });
}
