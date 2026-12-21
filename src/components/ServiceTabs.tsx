"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CheckIcon, WhatsAppIcon } from "./Icons";
import { services, waLink } from "@/lib/site";
import { cn } from "@/lib/utils";

export default function ServiceTabs() {
  const [active, setActive] = useState(services[0].id);

  // Les liens /services#recouvrement ouvrent directement le bon onglet.
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (services.some((s) => s.id === id)) setActive(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" data-stagger>
        {services.map((service) => (
          <button
            key={service.id}
            type="button"
            onClick={() => {
              setActive(service.id);
              history.replaceState(null, "", `#${service.id}`);
            }}
            aria-pressed={service.id === active}
            className={cn(
              "group relative overflow-hidden rounded-lg border p-4 text-left transition duration-300",
              service.id === active
                ? "border-transparent bg-brand-gradient text-white shadow-glow"
                : "border-line bg-raised hover:-translate-y-1 hover:border-brand-light/40 hover:shadow-card"
            )}
          >
            <span className={cn("block text-[11px] font-extrabold tracking-[0.2em]", service.id === active ? "text-sky" : "text-brand-light")}>
              {service.num}
            </span>
            <span className={cn("mt-2 block font-display text-[15px] font-bold leading-snug", service.id === active ? "text-white" : "text-ink")}>
              {service.title}
            </span>
          </button>
        ))}
      </div>

      {/* Tous les services restent dans le HTML (lisibles par Google) ; seul l'actif est affiché. */}
      {services.map((current) => (
        <div
          key={current.id}
          className={cn(
            "mt-12 animate-page-in items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]",
            current.id === active ? "grid" : "hidden"
          )}
        >
        <div className="tilt relative aspect-[4/3] overflow-hidden rounded-xl shadow-raise">
          <Image
            src={current.image}
            alt={current.title}
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-brand/35 to-transparent" />
          <span className="absolute bottom-4 left-4 font-display text-6xl font-extrabold text-white/90">{current.num}</span>
        </div>

        <div id={current.id}>
          <p className="eyebrow">Service {current.num}</p>
          <h2 className="text-3xl text-ink sm:text-[34px]">{current.title}</h2>
          {current.paragraphs.map((p) => (
            <p key={p} className="mt-4 leading-relaxed text-ink-dim">
              {p}
            </p>
          ))}
          <ul className="mt-6 space-y-3">
            {current.points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-ink">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-gradient text-white">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <a
            href={waLink(current.wa)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-8"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Contacter pour ce service sur WhatsApp
          </a>
        </div>
      </div>
      ))}
    </div>
  );
}
