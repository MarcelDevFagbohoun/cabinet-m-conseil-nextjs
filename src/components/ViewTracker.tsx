"use client";

import { useEffect } from "react";

/** Signale la consultation d'une fiche (statistiques de l'admin). */
export default function ViewTracker({ id }: { id: number }) {
  useEffect(() => {
    const url = `/api/properties/${id}/view`;
    if (navigator.sendBeacon) navigator.sendBeacon(url);
    else fetch(url, { method: "POST", keepalive: true }).catch(() => undefined);
  }, [id]);
  return null;
}
