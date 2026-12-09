import { redirect } from "next/navigation";
import { getSession, type SessionPayload } from "./auth";
import { queryOne } from "./db";
import { ensureSchema } from "./schema";

type AdminRow = {
  id: number;
  email: string;
  full_name: string;
  role: "admin" | "editor";
  is_active: number;
  session_version: number;
};

/**
 * Session administrateur vérifiée en base : le compte doit toujours exister,
 * être actif, et la session ne doit pas avoir été révoquée (changement de
 * mot de passe, désactivation). Le rôle et le nom viennent de la base.
 */
export async function getAdminSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;
  try {
    await ensureSchema();
    const user = await queryOne<AdminRow>(
      "SELECT id, email, full_name, role, is_active, session_version FROM admin_users WHERE id = ? LIMIT 1",
      [Number(session.sub)]
    );
    if (!user || !user.is_active) return null;
    if ((session.sv ?? 0) !== Number(user.session_version ?? 0)) return null;
    return { ...session, email: user.email, name: user.full_name, role: user.role };
  } catch {
    // Base injoignable : on garde la session signée pour afficher l'erreur
    // proprement plutôt que de déconnecter l'utilisateur.
    return session;
  }
}

/** Pour les pages de l'admin : redirige vers la connexion si besoin. */
export async function requireAdminPage(role?: "admin") {
  const session = await getAdminSession();
  if (!session) redirect("/gestion-9f2a7c/login");
  if (role === "admin" && session.role !== "admin") redirect("/gestion-9f2a7c");
  return session;
}
