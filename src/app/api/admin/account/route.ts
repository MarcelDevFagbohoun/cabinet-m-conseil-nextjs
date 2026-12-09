import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/api";
import { execute, queryOne } from "@/lib/db";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { accountSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Mise à jour de son propre compte : nom et (facultatif) mot de passe. */
export async function PUT(request: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const parsed = accountSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Données invalides." }, { status: 422 });
  }

  const id = Number(guard.session.sub);
  const user = await queryOne<{ password_hash: string; session_version: number; email: string; role: "admin" | "editor" }>(
    "SELECT password_hash, session_version, email, role FROM admin_users WHERE id = ? LIMIT 1",
    [id]
  );
  if (!user) return NextResponse.json({ error: "Compte introuvable." }, { status: 404 });

  const ok = await bcrypt.compare(parsed.data.current_password, user.password_hash);
  if (!ok) return NextResponse.json({ error: "Mot de passe actuel incorrect." }, { status: 403 });

  let sv = Number(user.session_version ?? 0);
  if (parsed.data.new_password) {
    const hash = await bcrypt.hash(parsed.data.new_password, 12);
    sv += 1; // déconnecte les autres appareils
    await execute(
      "UPDATE admin_users SET full_name = ?, password_hash = ?, session_version = ? WHERE id = ?",
      [parsed.data.full_name, hash, sv, id]
    );
  } else {
    await execute("UPDATE admin_users SET full_name = ? WHERE id = ?", [parsed.data.full_name, id]);
  }

  // Nouveau jeton pour l'appareil courant (nom et version à jour).
  const token = await signSession({ sub: String(id), email: user.email, name: parsed.data.full_name, role: user.role, sv });
  const response = NextResponse.json({ ok: true, passwordChanged: Boolean(parsed.data.new_password) });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
