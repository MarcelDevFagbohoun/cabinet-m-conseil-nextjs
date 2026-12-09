import AdminShell from "@/components/admin/AdminShell";
import AccountForm from "@/components/admin/AccountForm";
import { requireAdminPage } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell userName={session.name} role={session.role}>
      <h1 className="text-3xl text-ink">Mon compte</h1>
      <p className="mt-1 text-sm text-ink-dim">Votre nom et votre mot de passe de connexion à l&apos;administration.</p>
      <div className="mt-8">
        <AccountForm name={session.name} email={session.email} />
      </div>
    </AdminShell>
  );
}
