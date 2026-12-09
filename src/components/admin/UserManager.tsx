"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDate } from "@/lib/utils";
import { useToast } from "./Toast";

export type AdminUser = {
  id: number;
  email: string;
  full_name: string;
  role: "admin" | "editor";
  is_active: number;
  last_login_at: string | null;
  locked_until: string | null;
};

export default function UserManager({ users, currentId }: { users: AdminUser[]; currentId: number }) {
  const router = useRouter();
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState<number | "new" | null>(null);

  async function call(url: string, method: string, body?: unknown) {
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) {
      toast(data?.error || "Action impossible.", "error");
      return false;
    }
    return true;
  }

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setBusy("new");
    const ok = await call("/api/admin/users", "POST", {
      full_name: f.get("full_name"),
      email: f.get("email"),
      role: f.get("role"),
      password: f.get("password"),
    });
    setBusy(null);
    if (ok) {
      toast("Compte créé. Transmettez le mot de passe à la personne de façon sûre.");
      setCreating(false);
      router.refresh();
    }
  }

  async function update(user: AdminUser, body: Record<string, unknown>, message: string) {
    setBusy(user.id);
    if (await call(`/api/admin/users/${user.id}`, "PATCH", body)) {
      toast(message);
      router.refresh();
    }
    setBusy(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button type="button" onClick={() => setCreating((v) => !v)} className="btn-brand">
          {creating ? "Annuler" : "+ Nouveau compte"}
        </button>
      </div>

      {creating && (
        <form onSubmit={create} className="card grid animate-page-in gap-4 rounded-xl p-6 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="u-name">Nom complet</label>
            <input id="u-name" name="full_name" required minLength={2} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="u-email">Email</label>
            <input id="u-email" name="email" type="email" required className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="u-role">Rôle</label>
            <select id="u-role" name="role" defaultValue="editor" className="field">
              <option value="editor">Éditeur (biens, blog, messages)</option>
              <option value="admin">Administrateur (tout, y compris les comptes)</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="u-pass">Mot de passe provisoire</label>
            <input id="u-pass" name="password" type="text" required minLength={10} autoComplete="off" className="field" />
            <p className="mt-1 text-xs text-ink-faint">10 caractères min., majuscule, minuscule et chiffre.</p>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy === "new"} className="btn-brand disabled:opacity-60">
              {busy === "new" ? "Création…" : "Créer le compte"}
            </button>
          </div>
        </form>
      )}

      <ul className="space-y-3" data-stagger>
        {users.map((user) => {
          const self = user.id === currentId;
          const locked = user.locked_until && new Date(user.locked_until) > new Date();
          return (
            <li key={user.id} className="card flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${user.is_active ? "bg-brand-gradient" : "bg-slate-400"}`}>
                  {user.full_name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">
                    {user.full_name} {self && <span className="text-xs font-normal text-ink-faint">(vous)</span>}
                  </p>
                  <p className="truncate text-xs text-ink-faint">{user.email}</p>
                  <p className="mt-0.5 text-xs text-ink-faint">
                    {user.last_login_at ? `Dernière connexion : ${formatDate(user.last_login_at)}` : "Jamais connecté"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`badge ${user.role === "admin" ? "bg-brand/10 text-brand" : "bg-slate-100 text-slate-700"}`}>
                  {user.role === "admin" ? "Administrateur" : "Éditeur"}
                </span>
                {!user.is_active && <span className="badge bg-slate-200 text-slate-700">Désactivé</span>}
                {locked && (
                  <button
                    type="button"
                    disabled={busy === user.id}
                    onClick={() => update(user, { unlock: true }, "Compte déverrouillé.")}
                    className="badge bg-amber-100 text-amber-800 hover:bg-amber-200"
                  >
                    Verrouillé · Débloquer
                  </button>
                )}
                {!self && (
                  <>
                    <button
                      type="button"
                      disabled={busy === user.id}
                      onClick={() =>
                        update(user, { role: user.role === "admin" ? "editor" : "admin" }, "Rôle modifié.")
                      }
                      className="btn-ghost !px-3 !py-1.5 text-xs"
                    >
                      {user.role === "admin" ? "Passer éditeur" : "Passer admin"}
                    </button>
                    <button
                      type="button"
                      disabled={busy === user.id}
                      onClick={() => {
                        const password = prompt(
                          `Nouveau mot de passe pour ${user.full_name} (10 caractères min., majuscule, minuscule, chiffre) :`
                        );
                        if (password) update(user, { password }, "Mot de passe réinitialisé.");
                      }}
                      className="btn-ghost !px-3 !py-1.5 text-xs"
                    >
                      Mot de passe
                    </button>
                    <button
                      type="button"
                      disabled={busy === user.id}
                      onClick={() =>
                        update(user, { is_active: !user.is_active }, user.is_active ? "Compte désactivé." : "Compte réactivé.")
                      }
                      className="btn-ghost !px-3 !py-1.5 text-xs"
                    >
                      {user.is_active ? "Désactiver" : "Réactiver"}
                    </button>
                    <button
                      type="button"
                      disabled={busy === user.id}
                      onClick={async () => {
                        if (!confirm(`Supprimer définitivement le compte de ${user.full_name} ?`)) return;
                        setBusy(user.id);
                        if (await call(`/api/admin/users/${user.id}`, "DELETE")) {
                          toast("Compte supprimé.");
                          router.refresh();
                        }
                        setBusy(null);
                      }}
                      className="text-xs font-bold text-wine hover:underline"
                    >
                      Supprimer
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
