"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PropertyImage } from "@/lib/types";
import { cn } from "@/lib/utils";
import PropertyPlaceholder from "./PropertyPlaceholder";

/**
 * Galerie de fiche bien : fondu enchaîné, flèches, glissement au doigt,
 * clavier (← →, Échap) et plein écran.
 */
export default function Gallery({
  images,
  title,
  type = "maison",
}: {
  images: PropertyImage[];
  title: string;
  type?: string;
}) {
  const [active, setActive] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = images.length;

  const go = useCallback(
    (delta: number) => setActive((i) => (count ? (i + delta + count) % count : 0)),
    [count]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!fullscreen) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = fullscreen ? "hidden" : "";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [fullscreen, go]);

  if (!count) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
        <PropertyPlaceholder type={type} />
      </div>
    );
  }

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      touchX.current = null;
    },
  };

  const Slides = ({ sizes, contain = false }: { sizes: string; contain?: boolean }) => (
    <>
      {images.map((image, index) => (
        <Image
          key={image.id ?? index}
          src={image.url}
          alt={image.alt || `${title}, photo ${index + 1}`}
          fill
          priority={index === 0}
          sizes={sizes}
          className={cn(
            "transition-all duration-[900ms] ease-out",
            contain ? "object-contain" : "object-cover",
            index === active ? "scale-100 opacity-100" : "scale-105 opacity-0"
          )}
        />
      ))}
    </>
  );

  const Arrows = ({ dark = false }: { dark?: boolean }) =>
    count > 1 ? (
      <>
        {[-1, 1].map((d) => (
          <button
            key={d}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(d);
            }}
            aria-label={d < 0 ? "Photo précédente" : "Photo suivante"}
            className={cn(
              "absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full backdrop-blur transition hover:scale-110",
              d < 0 ? "left-3" : "right-3",
              dark ? "bg-white/15 text-white" : "bg-white/85 text-ink shadow-card"
            )}
          >
            {d < 0 ? "←" : "→"}
          </button>
        ))}
      </>
    ) : null;

  return (
    <div>
      <div className="group relative aspect-[16/10] overflow-hidden rounded-xl bg-bg-alt shadow-card" {...swipe}>
        <Slides sizes="(max-width: 1024px) 100vw, 66vw" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark/40 via-transparent to-transparent" />
        <Arrows />
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          className="absolute bottom-3 right-3 z-10 rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-ink shadow-card backdrop-blur transition hover:bg-white"
        >
          ⤢ Plein écran
        </button>
        {count > 1 && (
          <span className="absolute bottom-3 left-3 z-10 rounded-full bg-dark/70 px-3 py-1 text-xs font-bold text-white backdrop-blur">
            {active + 1} / {count}
          </span>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image.id ?? index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Afficher la photo ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-md ring-2 transition sm:w-28",
                index === active ? "ring-brand-light" : "opacity-70 ring-transparent hover:opacity-100"
              )}
            >
              <Image src={image.url} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photos : ${title}`}
          className="fixed inset-0 z-[80] grid animate-page-in place-items-center bg-dark/95 p-4 backdrop-blur"
          onClick={() => setFullscreen(false)}
          {...swipe}
        >
          <div className="relative h-full max-h-[86vh] w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <Slides sizes="100vw" contain />
            <Arrows dark />
          </div>
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-xl text-white hover:bg-white/25"
            aria-label="Fermer"
          >
            ×
          </button>
          <p className="absolute bottom-4 text-sm font-semibold text-on-dark-dim">
            {active + 1} / {count}
          </p>
        </div>
      )}
    </div>
  );
}
