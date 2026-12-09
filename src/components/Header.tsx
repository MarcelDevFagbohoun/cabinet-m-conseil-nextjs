"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site, waLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "./Icons";

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // L'en-tête se cache en descendant et revient dès qu'on remonte.
      setHidden(y > 320 && y > last + 4);
      if (y < last - 4 || y < 320) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Pages dont le haut est sombre : en-tête en texte clair tant qu'on n'a pas défilé.
  const onDark = !scrolled && !open && pathname.startsWith("/maisons-a-louer");

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        )}
      >
        <div className={cn("transition-all duration-500", scrolled ? "px-3 pt-3 sm:px-5" : "px-0 pt-0")}>
          <div
            className={cn(
              "mx-auto flex items-center justify-between gap-4 transition-all duration-500",
              scrolled
                ? "h-[64px] max-w-container rounded-full border border-white/60 bg-white/75 px-4 shadow-card backdrop-blur-xl sm:px-6"
                : "h-[84px] max-w-container px-5 sm:px-8"
            )}
          >
            <Link href="/" className="group flex items-center gap-3" aria-label="Cabinet M Conseils, accueil">
              <span className="relative grid h-11 w-11 place-items-center rounded-full bg-white shadow-card ring-1 ring-line transition duration-500 group-hover:rotate-[360deg]">
                <Image
                  src="/images/logo.png"
                  alt=""
                  width={40}
                  height={40}
                  className="h-9 w-9 object-contain"
                  priority
                />
              </span>
              <span className="leading-tight">
                <span className={cn("block font-display text-[16px] font-bold tracking-tight transition-colors", onDark ? "text-white" : "text-ink")}>
                  Cabinet <span className={onDark ? "text-sky" : "text-gradient"}>M</span> Conseils
                </span>
                <span className={cn("hidden text-[10.5px] font-semibold uppercase tracking-[0.18em] transition-colors sm:block", onDark ? "text-on-dark-dim" : "text-ink-faint")}>
                  {site.tagline}
                </span>
              </span>
            </Link>

            <nav aria-label="Navigation principale" className="hidden items-center gap-0.5 xl:flex">
              {nav.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-colors",
                      onDark
                        ? active
                          ? "text-white"
                          : "text-on-dark-dim hover:text-white"
                        : active
                          ? "text-brand"
                          : "text-ink-dim hover:text-ink"
                    )}
                  >
                    {item.href === "/maisons-a-louer" && (
                      <span className="ping-dot absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-sky" />
                    )}
                    {item.label}
                    <span
                      className={cn(
                        "absolute inset-x-3.5 -bottom-0.5 h-[2px] origin-left rounded-full bg-brand-gradient transition-transform duration-500",
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <a
                href={waLink("Bonjour Cabinet M Conseils, je souhaite obtenir des renseignements.")}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                className="btn-brand hidden !px-5 !py-2.5 sm:inline-flex"
              >
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp
              </a>
              <button
                type="button"
                aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="relative z-[70] grid h-11 w-11 place-items-center rounded-full border border-line-strong bg-white/80 backdrop-blur xl:hidden"
              >
                <span className="sr-only">Menu</span>
                <span className="relative block h-3.5 w-5">
                  <span
                    className={cn(
                      "absolute left-0 block h-0.5 w-5 rounded bg-ink transition-all duration-300",
                      open ? "top-1.5 rotate-45" : "top-0"
                    )}
                  />
                  <span
                    className={cn(
                      "absolute left-0 top-1.5 block h-0.5 w-5 rounded bg-ink transition-all duration-300",
                      open ? "opacity-0" : "opacity-100"
                    )}
                  />
                  <span
                    className={cn(
                      "absolute left-0 block h-0.5 w-5 rounded bg-ink transition-all duration-300",
                      open ? "top-1.5 -rotate-45" : "top-3"
                    )}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Espace réservé sous l'en-tête fixe */}
      <div aria-hidden="true" className="h-[84px]" />

      {/* Menu mobile plein écran */}
      <div
        className={cn(
          "fixed inset-0 z-[55] overflow-y-auto bg-bg/95 backdrop-blur-2xl transition-all duration-500 xl:hidden",
          open ? "visible opacity-100" : "invisible opacity-0"
        )}
      >
        <div className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        {open && (
          <nav className="container-x relative flex min-h-full flex-col pb-10 pt-28">
            <div className="menu-in flex flex-col">
              {nav.map((item, i) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-baseline gap-4 border-b border-line py-4 font-display text-2xl font-bold sm:text-3xl",
                    isActive(item.href) ? "text-brand" : "text-ink"
                  )}
                >
                  <span className="text-xs font-semibold text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a
                href={waLink("Bonjour Cabinet M Conseils, je souhaite obtenir des renseignements.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Écrire sur WhatsApp
              </a>
              <a href={site.phoneHref} className="btn-ghost">
                Appeler le {site.phoneDisplay}
              </a>
            </div>
          </nav>
        )}
      </div>
    </>
  );
}
