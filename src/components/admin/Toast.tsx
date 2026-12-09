"use client";

import { createContext, useCallback, useContext, useState } from "react";

type Tone = "success" | "error";
type ToastItem = { id: number; text: string; tone: Tone };

const ToastContext = createContext<(text: string, tone?: Tone) => void>(() => undefined);

/** Petites notifications de confirmation de l'admin (coin inférieur droit). */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((text: string, tone: Tone = "success") => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3800);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(92vw,360px)] flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto relative animate-page-in overflow-hidden rounded-lg px-4 py-3 text-sm font-semibold text-white shadow-raise ${
              t.tone === "error" ? "bg-wine" : "bg-dark"
            }`}
          >
            <span className="mr-2">{t.tone === "error" ? "⚠" : "✓"}</span>
            {t.text}
            <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-[toast-progress_3.8s_linear_both] bg-sky" />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
