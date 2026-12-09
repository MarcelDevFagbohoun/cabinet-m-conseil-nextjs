"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ContactMessage } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function MessageList({ initial }: { initial: ContactMessage[] }) {
  const router = useRouter();
  const [messages, setMessages] = useState(initial);
  const [busy, setBusy] = useState<number | "all" | null>(null);
  const [filter, setFilter] = useState<"all" | "unread" | "property">("all");
  const [q, setQ] = useState("");

  const unread = useMemo(() => messages.filter((m) => !m.is_read).length, [messages]);
  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === "unread" && m.is_read) return false;
      if (filter === "property" && !m.property_id) return false;
      if (!needle) return true;
      return [m.name, m.email, m.phone, m.subject, m.message, m.property_title]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(needle));
    });
  }, [messages, filter, q]);

  /** Numéro béninois → lien wa.me (préfixe 229 ajouté si absent). */
  function waNumber(phone: string | null) {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 8) return null;
    return digits.startsWith("229") ? digits : `229${digits}`;
  }

  async function markAllRead() {
    setBusy("all");
    await fetch("/api/admin/messages", { method: "PATCH" });
    setMessages((prev) => prev.map((m) => ({ ...m, is_read: 1 })));
    setBusy(null);
    router.refresh();
  }

  async function toggleRead(message: ContactMessage) {
    const next = message.is_read ? 0 : 1;
    setBusy(message.id);
    await fetch(`/api/admin/messages/${message.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_read: next === 1 }),
    });
    setMessages((prev) =>
      prev.map((m) => (m.id === message.id ? { ...m, is_read: next } : m))
    );
    setBusy(null);
    router.refresh();
  }

  async function remove(message: ContactMessage) {
    if (!confirm("Supprimer ce message ? Cette action est définitive.")) return;
    setBusy(message.id);
    await fetch(`/api/admin/messages/${message.id}`, { method: "DELETE" });
    setMessages((prev) => prev.filter((m) => m.id !== message.id));
    setBusy(null);
    router.refresh();
  }

  return (
    <>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-dim">
          {messages.length} message(s){unread > 0 ? ` · ${unread} non lu(s)` : ""}.
        </p>
        {unread > 0 && (
          <button
            onClick={markAllRead}
            disabled={busy === "all"}
            className="btn-ghost !py-2 text-xs disabled:opacity-60"
          >
            {busy === "all" ? "…" : "Tout marquer comme lu"}
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1 rounded-full bg-bg-alt p-1">
          {([
            ["all", `Tous (${messages.length})`],
            ["unread", `Non lus (${unread})`],
            ["property", "Demandes sur un bien"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filter === key ? "bg-white text-brand shadow-card" : "text-ink-dim hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher un nom, un email, un mot…"
          className="field sm:max-w-xs"
          aria-label="Rechercher dans les messages"
        />
      </div>

      <div className="mt-6 space-y-4">
        {visible.map((message) => (
          <article
            key={message.id}
            className={`card rounded-xl p-5 transition sm:p-6 ${message.is_read ? "" : "border-l-4 border-l-brand-light"}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-semibold text-ink">
                  {!message.is_read && (
                    <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-brand" />
                  )}
                  {message.name}
                </p>
                <p className="mt-0.5 break-words text-xs text-ink-faint">
                  <a href={`mailto:${message.email}`} className="hover:text-brand">
                    {message.email}
                  </a>
                  {message.phone ? ` · ${message.phone}` : ""}
                </p>
              </div>
              <p className="shrink-0 text-xs text-ink-faint">{formatDate(message.created_at)}</p>
            </div>

            {message.property_title && (
              <a
                href={`/biens-immobiliers/${message.property_slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand hover:bg-brand/15"
              >
                🏠 {message.property_title}
              </a>
            )}
            {message.subject && (
              <p className="mt-3 text-sm font-semibold text-ink">{message.subject}</p>
            )}
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-dim">
              {message.message}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-3 text-xs">
              <a
                href={`mailto:${message.email}${
                  message.subject ? `?subject=${encodeURIComponent("Re : " + message.subject)}` : ""
                }`}
                className="font-bold text-brand hover:underline"
              >
                Répondre par email
              </a>
              {waNumber(message.phone) && (
                <a
                  href={`https://wa.me/${waNumber(message.phone)}?text=${encodeURIComponent(
                    `Bonjour ${message.name}, ici le Cabinet M Conseils suite à votre message${
                      message.property_title ? ` concernant « ${message.property_title} »` : ""
                    }.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-600 hover:underline"
                >
                  Répondre sur WhatsApp
                </a>
              )}
              <button
                onClick={() => toggleRead(message)}
                disabled={busy === message.id}
                className="font-semibold text-ink-dim hover:text-brand disabled:opacity-60"
              >
                {message.is_read ? "Marquer non lu" : "Marquer lu"}
              </button>
              <button
                onClick={() => remove(message)}
                disabled={busy === message.id}
                className="font-bold text-wine hover:underline disabled:opacity-60"
              >
                Supprimer
              </button>
            </div>
          </article>
        ))}

        {visible.length === 0 && (
          <p className="card p-8 text-center text-ink-faint">
            {messages.length === 0 ? "Aucun message pour le moment." : "Aucun message ne correspond."}
          </p>
        )}
      </div>
    </>
  );
}
