import Image from "next/image";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import PropertyPlaceholder from "@/components/PropertyPlaceholder";
import { statusLabels } from "@/components/PropertyCard";
import { EyeIcon, HomeIcon, KeyIcon, MailIcon, PenIcon } from "@/components/Icons";
import { requireAdminPage } from "@/lib/session";
import { getAdminStats } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

function greeting() {
  const h = Number(
    new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Porto-Novo" }).format(new Date())
  );
  return h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir";
}

export default async function AdminDashboard() {
  const session = await requireAdminPage();

  let stats: Awaited<ReturnType<typeof getAdminStats>> | null = null;
  try {
    stats = await getAdminStats();
  } catch (error) {
    console.error(error);
  }

  const tiles = stats
    ? [
        {
          label: "Logements à louer",
          value: stats.rentalsAvailable,
          hint: `${stats.rentals} au total`,
          href: "/gestion-9f2a7c/biens?transaction=location",
          icon: KeyIcon,
          tone: "from-brand to-brand-light",
        },
        {
          label: "Biens publiés",
          value: stats.publishedProperties,
          hint: `${stats.properties} enregistrés · ${stats.closed} vendus/loués`,
          href: "/gestion-9f2a7c/biens",
          icon: HomeIcon,
          tone: "from-[#7048E8] to-[#9775FA]",
        },
        {
          label: "Messages non lus",
          value: stats.unreadMessages,
          hint: `${stats.messagesWeek} reçus cette semaine`,
          href: "/gestion-9f2a7c/messages",
          icon: MailIcon,
          tone: "from-[#0E8AA8] to-sky",
        },
        {
          label: "Articles",
          value: stats.posts,
          hint: "Blog juridique",
          href: "/gestion-9f2a7c/blog",
          icon: PenIcon,
          tone: "from-[#E8590C] to-[#F59F00]",
        },
      ]
    : [];

  return (
    <AdminShell userName={session.name} role={session.role}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand-light">
            {new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Africa/Porto-Novo" }).format(new Date())}
          </p>
          <h1 className="mt-1 text-3xl text-ink">
            {greeting()}, {session.name.split(" ")[0]} <span className="inline-block origin-[70%_70%] animate-[wave_2.4s_ease-in-out_.6s_1]">👋</span>
          </h1>
          <p className="mt-1 text-sm text-ink-dim">Voici l&apos;activité du site du cabinet.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/gestion-9f2a7c/biens/nouveau?transaction=location&type=maison" className="btn-brand !py-2.5">
            + Maison à louer
          </Link>
          <Link href="/gestion-9f2a7c/biens/nouveau" className="btn-ghost !py-2.5">
            + Autre bien
          </Link>
          <Link href="/gestion-9f2a7c/blog/nouveau" className="btn-ghost !py-2.5">
            + Article
          </Link>
        </div>
      </div>

      {!stats ? (
        <p className="mt-8 rounded-lg border border-wine/30 bg-wine/5 p-4 text-sm text-wine">
          Connexion à la base de données impossible. Vérifiez les variables DB_* du serveur.
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-stagger>
            {tiles.map((t) => (
              <Link
                key={t.label}
                href={t.href}
                className={`group relative overflow-hidden rounded-xl bg-gradient-to-br ${t.tone} p-5 text-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-raise`}
              >
                <span className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10 transition-transform duration-700 group-hover:scale-150" />
                <t.icon className="relative h-6 w-6 opacity-90" />
                <p className="relative mt-4 font-display text-4xl font-extrabold" data-count={t.value}>
                  {t.value}
                </p>
                <p className="relative mt-1 text-sm font-semibold">{t.label}</p>
                <p className="relative mt-0.5 text-xs text-white/75">{t.hint}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1.25fr_1fr]">
            {/* Derniers biens */}
            <section className="card rounded-xl p-5 sm:p-6" data-reveal="up">
              <div className="flex items-center justify-between">
                <h2 className="text-lg text-ink">Derniers biens modifiés</h2>
                <Link href="/gestion-9f2a7c/biens" className="text-xs font-bold text-brand-light hover:underline">
                  Tout voir →
                </Link>
              </div>
              <ul className="mt-4 divide-y divide-line">
                {stats.recentProperties.map((p) => (
                  <li key={p.id}>
                    <Link href={`/gestion-9f2a7c/biens/${p.id}`} className="flex items-center gap-3 py-3 transition hover:translate-x-1">
                      <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-bg-alt">
                        {p.cover_image ? (
                          <Image src={p.cover_image} alt="" fill sizes="64px" className="object-cover" />
                        ) : (
                          <PropertyPlaceholder type={p.type} label="" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{p.title}</span>
                        <span className="text-xs text-ink-faint">
                          {p.transaction === "location" ? "À louer" : "À vendre"} · {statusLabels[p.status]} ·{" "}
                          {formatDate(p.updated_at)}
                        </span>
                      </span>
                      <span
                        className={`badge shrink-0 ${p.is_published ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}
                      >
                        {p.is_published ? "En ligne" : "Brouillon"}
                      </span>
                    </Link>
                  </li>
                ))}
                {stats.recentProperties.length === 0 && (
                  <li className="py-6 text-center text-sm text-ink-faint">Aucun bien pour le moment.</li>
                )}
              </ul>
            </section>

            <div className="space-y-6">
              {/* Derniers messages */}
              <section className="card rounded-xl p-5 sm:p-6" data-reveal="up">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg text-ink">Derniers messages</h2>
                  <Link href="/gestion-9f2a7c/messages" className="text-xs font-bold text-brand-light hover:underline">
                    Boîte de réception →
                  </Link>
                </div>
                <ul className="mt-4 space-y-3">
                  {stats.recentMessages.map((m) => (
                    <li key={m.id} className="flex gap-3">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${m.is_read ? "bg-slate-300" : "ping-dot bg-brand-light"}`}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {m.name}
                          {m.subject ? <span className="font-normal text-ink-faint"> · {m.subject}</span> : null}
                        </span>
                        <span className="line-clamp-1 text-xs text-ink-dim">{m.message}</span>
                      </span>
                    </li>
                  ))}
                  {stats.recentMessages.length === 0 && (
                    <li className="py-4 text-center text-sm text-ink-faint">Aucun message reçu.</li>
                  )}
                </ul>
              </section>

              {/* Biens les plus consultés */}
              <section className="card rounded-xl p-5 sm:p-6" data-reveal="up">
                <h2 className="flex items-center gap-2 text-lg text-ink">
                  <EyeIcon className="h-5 w-5 text-brand-light" /> Les plus consultés
                </h2>
                <ul className="mt-4 space-y-3">
                  {stats.topViewed.map((p, i) => {
                    const max = stats!.topViewed[0]?.views || 1;
                    return (
                      <li key={p.id}>
                        <div className="flex justify-between gap-3 text-sm">
                          <Link href={`/gestion-9f2a7c/biens/${p.id}`} className="truncate font-semibold text-ink hover:text-brand">
                            {i + 1}. {p.title}
                          </Link>
                          <span className="shrink-0 font-bold text-brand">{p.views}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-bg-alt">
                          <div
                            className="h-full origin-left animate-[bar_1s_cubic-bezier(.16,1,.3,1)_both] rounded-full bg-brand-gradient"
                            style={{ width: `${Math.max(6, (p.views / max) * 100)}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                  {stats.topViewed.length === 0 && (
                    <li className="text-sm text-ink-faint">Les statistiques de consultation apparaîtront ici.</li>
                  )}
                </ul>
              </section>
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
