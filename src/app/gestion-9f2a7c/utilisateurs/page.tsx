import AdminShell from "@/components/admin/AdminShell";
import UserManager, { type AdminUser } from "@/components/admin/UserManager";
import { query } from "@/lib/db";
import { requireAdminPage } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const session = await requireAdminPage("admin");
  let users: AdminUser[] = [];
  try {
    users = await query<AdminUser>(
      "SELECT id, email, full_name, role, is_active, last_login_at, locked_until FROM admin_users ORDER BY created_at ASC"
    );
  } catch (error) {
    console.error(error);
  }

  return (
    <AdminShell userName={session.name} role={session.role}>
      <h1 className="text-3xl text-ink">Utilisateurs</h1>
      <p className="mt-1 text-sm text-ink-dim">
        Comptes ayant accès à l&apos;administration. Un éditeur gère les biens, le blog et les messages ; seul un
        administrateur gère les comptes.
      </p>
      <div className="mt-8">
        <UserManager users={users} currentId={Number(session.sub)} />
      </div>
    </AdminShell>
  );
}
