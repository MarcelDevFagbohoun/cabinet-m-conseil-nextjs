import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/api";
import { execute, query, queryOne } from "@/lib/db";
import { userCreateSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireAdmin("admin");
  if (!guard.ok) return guard.response;
  const users = await query(
    "SELECT id, email, full_name, role, is_active, last_login_at, locked_until, created_at FROM admin_users ORDER BY created_at ASC"
  );
  return NextResponse.json({ users });
}

/** Création d'un compte (réservé aux administrateurs). */
export async function POST(request: Request) {
  const guard = await requireAdmin("admin");
  if (!guard.ok) return guard.response;

  const parsed = userCreateSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Données invalides." }, { status: 422 });
  }
  const { email, full_name, role, password } = parsed.data;

  const exists = await queryOne("SELECT id FROM admin_users WHERE email = ? LIMIT 1", [email]);
  if (exists) return NextResponse.json({ error: "Un compte existe déjà avec cet email." }, { status: 409 });

  const hash = await bcrypt.hash(password, 12);
  const result = await execute(
    "INSERT INTO admin_users (email, password_hash, full_name, role, is_active) VALUES (?,?,?,?,1)",
    [email, hash, full_name, role]
  );
  return NextResponse.json({ ok: true, id: result.insertId }, { status: 201 });
}
