import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/api";
import { execute, queryOne } from "@/lib/db";
import { userUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function activeAdminCount(excludeId: number) {
  const row = await queryOne<{ n: number }>(
    "SELECT COUNT(*) AS n FROM admin_users WHERE role = 'admin' AND is_active = 1 AND id <> ?",
    [excludeId]
  );
  return Number(row?.n ?? 0);
}

/** Modifier un compte : rôle, activation, déverrouillage, nouveau mot de passe. */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const guard = await requireAdmin("admin");
  if (!guard.ok) return guard.response;
  const id = parseId(params.id);
  if (!id) return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });

  const parsed = userUpdateSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Données invalides." }, { status: 422 });
  }
  const data = parsed.data;
  const isSelf = id === Number(guard.session.sub);

  const user = await queryOne<{ id: number; role: string }>("SELECT id, role FROM admin_users WHERE id = ? LIMIT 1", [id]);
  if (!user) return NextResponse.json({ error: "Compte introuvable." }, { status: 404 });

  // Garde-fous : on ne peut ni se désactiver, ni retirer le dernier administrateur.
  if (isSelf && (data.is_active === false || data.role === "editor")) {
    return NextResponse.json({ error: "Vous ne pouvez pas désactiver ou rétrograder votre propre compte." }, { status: 400 });
  }
  if (user.role === "admin" && (data.is_active === false || data.role === "editor") && (await activeAdminCount(id)) === 0) {
    return NextResponse.json({ error: "Il doit rester au moins un administrateur actif." }, { status: 400 });
  }

  const sets: string[] = [];
  const values: (string | number | null)[] = [];
  let revoke = false;
  if (data.full_name) {
    sets.push("full_name = ?");
    values.push(data.full_name);
  }
  if (data.role) {
    sets.push("role = ?");
    values.push(data.role);
    revoke = true;
  }
  if (data.is_active !== undefined) {
    sets.push("is_active = ?");
    values.push(data.is_active ? 1 : 0);
    if (!data.is_active) revoke = true;
  }
  if (data.unlock) {
    sets.push("failed_attempts = 0", "locked_until = NULL");
  }
  if (data.password) {
    sets.push("password_hash = ?");
    values.push(await bcrypt.hash(data.password, 12));
    revoke = true;
  }
  if (revoke && !isSelf) sets.push("session_version = session_version + 1");
  if (!sets.length) return NextResponse.json({ error: "Aucune modification." }, { status: 400 });

  await execute(`UPDATE admin_users SET ${sets.join(", ")} WHERE id = ?`, [...values, id]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const guard = await requireAdmin("admin");
  if (!guard.ok) return guard.response;
  const id = parseId(params.id);
  if (!id) return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  if (id === Number(guard.session.sub)) {
    return NextResponse.json({ error: "Vous ne pouvez pas supprimer votre propre compte." }, { status: 400 });
  }
  const user = await queryOne<{ role: string; is_active: number }>("SELECT role, is_active FROM admin_users WHERE id = ? LIMIT 1", [id]);
  if (!user) return NextResponse.json({ error: "Compte introuvable." }, { status: 404 });
  if (user.role === "admin" && user.is_active && (await activeAdminCount(id)) === 0) {
    return NextResponse.json({ error: "Il doit rester au moins un administrateur actif." }, { status: 400 });
  }
  await execute("DELETE FROM admin_users WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
