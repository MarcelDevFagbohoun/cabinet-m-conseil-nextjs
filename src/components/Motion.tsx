"use client";

import { useEffect } from "react";

/**
 * Moteur d'animations du site, monté une seule fois dans le layout racine.
 * Les pages restent des Server Components : on se contente de poser des
 * attributs dans le HTML et ce composant les anime.
 *
 *  - [data-reveal]                                       apparition douce au défilement
 *  - [data-stagger]                                     enfants en cascade
 *  - [data-count="15"] (+ data-suffix)                  compteur animé
 *  - #scroll-progress                                   barre de lecture
 *
 * Tout est coupé si l'utilisateur a demandé moins d'animations.
 */
export default function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    /* ---------- Barre de lecture ---------- */
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        doc.style.setProperty("--progress", String(max > 0 ? doc.scrollTop / max : 0));
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    /* ---------- 3D de l'accueil (souris uniquement) ---------- */
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let tilted: HTMLElement | null = null;
    const resetTilt = () => {
      if (!tilted) return;
      tilted.classList.remove("is-tilting");
      tilted.style.removeProperty("--rx");
      tilted.style.removeProperty("--ry");
      tilted = null;
    };
    const onMove = (e: PointerEvent) => {
      const target = e.target as Element | null;

      // Scène du hero : pivote selon la position de la souris dans la fenêtre.
      const scene = document.querySelector<HTMLElement>(".scene-3d-inner");
      if (scene) {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        scene.style.setProperty("--sx", `${(x * 16).toFixed(2)}deg`);
        scene.style.setProperty("--sy", `${(-y * 10).toFixed(2)}deg`);
      }

      // Cartes : inclinaison + reflet de lumière.
      const card = target?.closest<HTMLElement>(".home-3d .tilt") ?? null;
      if (card !== tilted) resetTilt();
      if (card) {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.classList.add("is-tilting");
        card.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${((px - 0.5) * 12).toFixed(2)}deg`);
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        tilted = card;
      }
    };
    if (finePointer && !reduce) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", resetTilt);
    }

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", resetTilt);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return <div id="scroll-progress" aria-hidden="true" />;
}
