import AdminShell from "@/components/admin/AdminShell";
import MessageList from "@/components/admin/MessageList";
import { requireAdminPage } from "@/lib/session";
import { query } from "@/lib/db";
import type { ContactMessage } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const session = await requireAdminPage();

  let messages: ContactMessage[] = [];
  try {
    messages = await query<ContactMessage>(
      `SELECT m.*, p.title AS property_title, p.slug AS property_slug
       FROM contact_messages m LEFT JOIN properties p ON p.id = m.property_id
       ORDER BY m.created_at DESC LIMIT 200`
    );
  } catch {
    messages = [];
  }

  return (
    <AdminShell userName={session.name} role={session.role}>
      <h1 className="text-3xl text-ink">Messages reçus</h1>
      <MessageList initial={messages} />
    </AdminShell>
  );
}
