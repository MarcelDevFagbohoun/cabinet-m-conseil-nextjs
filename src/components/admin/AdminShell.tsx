"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  ExternalIcon,
  GridIcon,
  HomeIcon,
  KeyIcon,
  LogoutIcon,
  MailIcon,
  PenIcon,
  UserIcon,
  UsersIcon,
} from "../Icons";
import { ToastProvider } from "./Toast";

type Role = "admin" | "editor";

const links: { href: string; label: string; icon: (p: { className?: string }) => JSX.Element; role?: Role; match?: (path: string, search: string) => boolean }[] = [
  { href: "/gestion-9f2a7c", label: "Tableau de bord", icon: GridIcon },
  {
    href: "/gestion-9f2a7c/biens?transaction=location",
    label: "Maisons à louer",
    icon: KeyIcon,
    match: (p, s) => p.startsWith("/gestion-9f2a7c/biens") && s.includes("transaction=location"),
  },
  {
    href: "/gestion-9f2a7c/biens",
    label: "Tous les biens",
    icon: HomeIcon,
    match: (p, s) => p.startsWith("/gestion-9f2a7c/biens") && !s.includes("transaction=location"),
  },
  { href: "/gestion-9f2a7c/blog", label: "Blog", icon: PenIcon },
  { href: "/gestion-9f2a7c/messages", label: "Messages", icon: MailIcon },
  { href: "/gestion-9f2a7c/utilisateurs", label: "Utilisateurs", icon: UsersIcon, role: "admin" },
  { href: "/gestion-9f2a7c/compte", label: "Mon compte", icon: UserIcon },
];

export default function AdminShell({
  children,
  userName,
  role = "admin",
}: {
  children: React.ReactNode;
  userName: string;
  role?: Role;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setSearch(window.location.search);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/admin/messages")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => alive && d && setUnread(Number(d.unread) || 0))
        .catch(() => undefined);
    load();
    const timer = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [pathname]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/gestion-9f2a7c/login");
    router.refresh();
  }

  const isActive = (link: (typeof links)[number]) => {
    if (link.match) return link.match(pathname, search);
    if (link.href === "/gestion-9f2a7c") return pathname === "/gestion-9f2a7c";
    return pathname.startsWith(link.href);
  };

  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const nav = (
    <nav className="menu-in flex flex-col gap-1" aria-label="Administration">
      {links
        .filter((l) => !l.role || l.role === role)
        .map((link) => {
          const active = isActive(link);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setSearch(link.href.includes("?") ? `?${link.href.split("?")[1]}` : "")}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                active ? "bg-white/10 text-white" : "text-on-dark-dim hover:bg-white/5 hover:text-white"
              )}
            >
              {active && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-sky" />}
              <link.icon className={cn("h-5 w-5 transition", active ? "text-sky" : "group-hover:text-sky")} />
              {link.label}
              {link.href.endsWith("/messages") && unread > 0 && (
                <span className="ml-auto rounded-full bg-sky px-2 py-0.5 text-[11px] font-bold text-dark">{unread}</span>
              )}
            </Link>
          );
        })}
    </nav>
  );

  const sidebar = (
    <div className="relative flex h-full flex-col overflow-hidden bg-dark p-4 text-on-dark">
      <div className="aurora aurora-dark opacity-60" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="relative flex items-center gap-3 px-2 py-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white">
          <Image src="/images/logo.png" alt="" width={32} height={32} className="h-8 w-8 object-contain" />
        </span>
        <div className="leading-tight">
          <p className="font-display text-[15px] font-bold text-white">
            Cabinet <span className="text-sky">M</span> Conseils
          </p>
          <p className="text-[11px] uppercase tracking-widest text-on-dark-dim">Administration</p>
        </div>
      </div>

      <div className="relative mt-6 flex-1">{nav}</div>

      <div className="relative mt-6 space-y-1 border-t border-white/10 pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-on-dark-dim hover:bg-white/5 hover:text-white"
        >
          <ExternalIcon className="h-5 w-5" /> Voir le site
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-on-dark-dim hover:bg-white/5 hover:text-red-300"
        >
          <LogoutIcon className="h-5 w-5" /> Se déconnecter
        </button>
        <div className="mt-3 flex items-center gap-3 rounded-lg bg-white/5 p-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white">
            {initials}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold text-white">{userName}</span>
            <span className="text-[11px] text-on-dark-dim">{role === "admin" ? "Administrateur" : "Éditeur"}</span>
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <ToastProvider>
    <div className="min-h-screen bg-bg">
      {/* Barre latérale fixe (grand écran) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {/* Barre supérieure (mobile / tablette) */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-white/85 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="grid h-10 w-10 place-items-center rounded-full border border-line-strong"
          aria-label="Ouvrir le menu"
        >
          <span className="space-y-1">
            <span className="block h-0.5 w-5 bg-ink" />
            <span className="block h-0.5 w-5 bg-ink" />
            <span className="block h-0.5 w-5 bg-ink" />
          </span>
        </button>
        <p className="font-display font-bold text-ink">
          Cabinet <span className="text-gradient">M</span> · Admin
        </p>
        <Link href="/gestion-9f2a7c/messages" className="relative grid h-10 w-10 place-items-center rounded-full border border-line-strong" aria-label="Messages">
          <MailIcon className="h-5 w-5 text-ink" />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </Link>
      </div>

      {/* Tiroir mobile */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 animate-page-in bg-dark/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Fermer le menu" />
          <aside className="absolute inset-y-0 left-0 w-[82%] max-w-xs animate-[menu-item_.4s_cubic-bezier(.16,1,.3,1)_both]">{sidebar}</aside>
        </div>
      )}

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:ml-64 lg:px-10 lg:py-10">
        <div key={pathname} className="mx-auto max-w-6xl animate-page-in">
          {children}
        </div>
      </main>
    </div>
    </ToastProvider>
  );
}
