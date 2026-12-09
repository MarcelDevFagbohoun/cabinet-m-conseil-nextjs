import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import PostForm from "@/components/admin/PostForm";
import { requireAdminPage } from "@/lib/session";
import { getPostById } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminPostEditPage({ params }: { params: { id: string } }) {
  const session = await requireAdminPage();

  const isNew = params.id === "nouveau";
  const post = isNew ? undefined : await getPostById(Number(params.id)).catch(() => null);
  if (!isNew && !post) notFound();

  return (
    <AdminShell userName={session.name} role={session.role}>
      <h1 className="text-2xl text-ink">
        {isNew ? "Nouvel article" : `Modifier : ${post!.title}`}
      </h1>
      <div className="mt-8">
        <PostForm post={post ?? undefined} />
      </div>
    </AdminShell>
  );
}
