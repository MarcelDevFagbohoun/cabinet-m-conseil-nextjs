"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CopyIcon, StarIcon, TrashIcon } from "../Icons";
import { useToast } from "./Toast";

type Props = {
  id: number;
  isPublished: boolean;
  isFeatured: boolean;
  status: string;
};

/** Actions rapides d'une ligne de la liste des biens (sans ouvrir le formulaire). */
export default function PropertyRowActions({ id, isPublished, isFeatured, status }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [state, setState] = useState({ isPublished, isFeatured, status });

  async function patch(body: Record<string, unknown>, key: string, success: string) {
    setBusy(key);
    const res = await fetch(`/api/admin/properties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    setBusy(null);
    if (!res?.ok) {
      const data = await res?.json().catch(() => ({}));
      toast(data?.error || "Modification impossible.", "error");
      return false;
    }
    toast(success);
    router.refresh();
    return true;
  }

  async function duplicate() {
    setBusy("dup");
    const res = await fetch(`/api/admin/properties/${id}/duplicate`, { method: "POST" }).catch(() => null);
    setBusy(null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) {
      toast(data?.error || "Duplication impossible.", "error");
      return;
    }
    toast("Bien dupliqué en brouillon.");
    router.push(`/gestion-9f2a7c/biens/${data.id}`);
  }

  async function remove() {
    if (!confirm("Supprimer définitivement ce bien, ses photos et ses documents ?")) return;
    setBusy("del");
    const res = await fetch(`/api/admin/properties/${id}`, { method: "DELETE" }).catch(() => null);
    setBusy(null);
    if (!res?.ok) {
      toast("Suppression impossible.", "error");
      return;
    }
    toast("Bien supprimé.");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={state.isPublished}
        disabled={busy === "pub"}
        onClick={async () => {
          const next = !state.isPublished;
          if (await patch({ is_published: next }, "pub", next ? "Bien publié sur le site." : "Bien retiré du site."))
            setState((s) => ({ ...s, isPublished: next }));
        }}
        className="flex items-center gap-2 text-xs font-semibold text-ink-dim"
        title={state.isPublished ? "Retirer du site" : "Publier sur le site"}
      >
        <span
          className={`relative h-5 w-9 rounded-full transition ${state.isPublished ? "bg-emerald-500" : "bg-slate-300"}`}
        >
          <span
            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
              state.isPublished ? "left-[18px]" : "left-0.5"
            }`}
          />
        </span>
        {state.isPublished ? "En ligne" : "Brouillon"}
      </button>

      <select
        aria-label="Statut"
        value={state.status}
        disabled={busy === "status"}
        onChange={async (e) => {
          const next = e.target.value;
          if (await patch({ status: next }, "status", "Statut mis à jour.")) setState((s) => ({ ...s, status: next }));
        }}
        className="rounded-full border border-line-strong bg-raised px-2.5 py-1 text-xs font-semibold text-ink"
      >
        <option value="disponible">Disponible</option>
        <option value="reserve">Réservé</option>
        <option value="loue">Loué</option>
        <option value="vendu">Vendu</option>
      </select>

      <button
        type="button"
        onClick={async () => {
          const next = !state.isFeatured;
          if (await patch({ is_featured: next }, "feat", next ? "Mis à la une." : "Retiré de la une."))
            setState((s) => ({ ...s, isFeatured: next }));
        }}
        disabled={busy === "feat"}
        className={`grid h-8 w-8 place-items-center rounded-full border transition ${
          state.isFeatured ? "border-amber-300 bg-amber-50 text-amber-500" : "border-line-strong text-ink-faint hover:text-amber-500"
        }`}
        title={state.isFeatured ? "Retirer de la une" : "Mettre à la une"}
        aria-label={state.isFeatured ? "Retirer de la une" : "Mettre à la une"}
      >
        <StarIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={duplicate}
        disabled={busy === "dup"}
        className="grid h-8 w-8 place-items-center rounded-full border border-line-strong text-ink-faint transition hover:text-brand"
        title="Dupliquer"
        aria-label="Dupliquer"
      >
        <CopyIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={remove}
        disabled={busy === "del"}
        className="grid h-8 w-8 place-items-center rounded-full border border-line-strong text-ink-faint transition hover:border-red-200 hover:bg-red-50 hover:text-wine"
        title="Supprimer"
        aria-label="Supprimer"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
