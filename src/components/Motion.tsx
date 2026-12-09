"use client";

import { useEffect } from "react";

/**
 * Moteur d'animations du site, monté une seule fois dans le layout racine.
 * Les pages restent des Server Components : on se contente de poser des
 * attributs dans le HTML et ce composant les anime.
 *
 *  - [data-reveal="up|left|right|zoom|blur|flip|mask"]  apparition au défilement
 *  - [data-stagger]                                     enfants en cascade
 *  - [data-count="15"] (+ data-suffix)                  compteur animé
 *  - .tilt                                              inclinaison 3D au survol
 *  - .spotlight                                         halo qui suit le curseur
 *  - [data-magnetic]                                    bouton « aimanté »
 *  - [data-parallax="0.15"]                             parallaxe au défilement
 *  - #scroll-progress                                   barre de lecture
 *
 * Tout est coupé si l'utilisateur a demandé moins d'animations.
 */
export default function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    /* ---------- Apparitions + compteurs ---------- */
    const seen = new WeakSet<Element>();

    const runCounter = (el: HTMLElement) => {
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      const suffix = el.dataset.suffix ?? "";
      const pad = Number(el.dataset.pad ?? 0);
      const fmt = (n: number) => String(Math.round(n)).padStart(pad, "0") + suffix;
      if (reduce) {
        el.textContent = fmt(target);
        return;
      }
      const duration = 1800;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = fmt(target * eased);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.classList.add("is-visible");
          if (el.dataset.count !== undefined) runCounter(el);
          io.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    const scan = (root: ParentNode = document) => {
      root
        .querySelectorAll<HTMLElement>("[data-reveal], [data-stagger], [data-count], .draw-underline")
        .forEach((el) => {
          if (seen.has(el)) return;
          seen.add(el);
          io.observe(el);
        });
    };
    scan();

    // Les navigations internes Next.js ajoutent du contenu sans recharger.
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) scan(node.parentNode ?? node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    /* ---------- Barre de lecture + parallaxe ---------- */
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        doc.style.setProperty("--progress", String(max > 0 ? doc.scrollTop / max : 0));
        if (!reduce) {
          document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
            const speed = Number(el.dataset.parallax) || 0.1;
            const rect = el.getBoundingClientRect();
            const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
            el.style.transform = `translate3d(0, ${(-offset).toFixed(1)}px, 0)`;
          });
        }
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    /* ---------- Inclinaison 3D, halo, effet aimant (souris uniquement) ---------- */
    let current: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const target = e.target as Element | null;

      const spot = target?.closest<HTMLElement>(".spotlight");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }

      const tilt = target?.closest<HTMLElement>(".tilt");
      if (current && current !== tilt) {
        current.classList.remove("is-tilting");
        current.style.removeProperty("--rx");
        current.style.removeProperty("--ry");
      }
      current = tilt ?? null;
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tilt.classList.add("is-tilting");
        tilt.style.setProperty("--rx", `${(-py * 8).toFixed(2)}deg`);
        tilt.style.setProperty("--ry", `${(px * 10).toFixed(2)}deg`);
      }

      const mag = target?.closest<HTMLElement>("[data-magnetic]");
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        if (el !== mag) el.style.transform = "";
      });
      if (mag) {
        const r = mag.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        mag.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px)`;
      }
    };
    const onLeave = () => {
      if (current) {
        current.classList.remove("is-tilting");
        current.style.removeProperty("--rx");
        current.style.removeProperty("--ry");
        current = null;
      }
    };
    if (finePointer && !reduce) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div id="scroll-progress" aria-hidden="true" />;
}
