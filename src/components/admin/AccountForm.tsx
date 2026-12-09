"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "./Toast";

export default function AccountForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = String(form.get("new_password") || "");
    if (next && next !== form.get("confirm_password")) {
      setError("Les deux nouveaux mots de passe ne correspondent pas.");
      return;
    }
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/account", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: form.get("full_name"),
        current_password: form.get("current_password"),
        new_password: next,
      }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setSaving(false);
    if (!res?.ok) {
      setError(data?.error || "Enregistrement impossible.");
      return;
    }
    (event.target as HTMLFormElement).reset();
    toast(data.passwordChanged ? "Mot de passe modifié. Les autres appareils sont déconnectés." : "Profil mis à jour.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card max-w-2xl space-y-5 rounded-xl p-6 sm:p-8">
      {error && <p className="rounded-md border border-wine/30 bg-wine/5 p-3 text-sm font-semibold text-wine">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="full_name">Nom complet</label>
          <input id="full_name" name="full_name" defaultValue={name} required minLength={2} className="field" />
        </div>
        <div>
          <label className="field-label" htmlFor="email">Email de connexion</label>
          <input id="email" value={email} disabled className="field opacity-70" />
        </div>
      </div>

      <fieldset className="space-y-4 rounded-lg border border-line p-4">
        <legend className="px-1 text-sm font-bold text-ink">Changer le mot de passe (facultatif)</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="new_password">Nouveau mot de passe</label>
            <input id="new_password" name="new_password" type="password" autoComplete="new-password" minLength={10} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="confirm_password">Confirmer</label>
            <input id="confirm_password" name="confirm_password" type="password" autoComplete="new-password" className="field" />
          </div>
        </div>
        <p className="text-xs text-ink-faint">10 caractères minimum, avec une majuscule, une minuscule et un chiffre.</p>
      </fieldset>

      <div>
        <label className="field-label" htmlFor="current_password">Mot de passe actuel *</label>
        <input id="current_password" name="current_password" type="password" required autoComplete="current-password" className="field" />
        <p className="mt-1 text-xs text-ink-faint">Requis pour confirmer toute modification.</p>
      </div>

      <button type="submit" disabled={saving} className="btn-brand disabled:opacity-60">
        {saving ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
