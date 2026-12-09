/**
 * Photos libres de droits (licences Unsplash et Pexels : usage commercial
 * gratuit, sans attribution obligatoire — crédits indiqués par courtoisie).
 * Elles passent par next/image : converties en AVIF/WebP et redimensionnées
 * pour chaque écran, puis mises en cache par l'hébergeur.
 */
export const photos = {
  /** Signature de documents lors d'un rendez-vous — Gabrielle Henderson / Unsplash */
  signature: {
    src: "https://images.unsplash.com/photo-1562564055-71e051d33c19",
    alt: "Signature d'un document juridique lors d'un rendez-vous au cabinet",
  },
  /** Vue aérienne de Porto-Novo, Bénin — Yanick Folly / Unsplash */
  quartierBenin: {
    src: "https://images.unsplash.com/photo-1600241005059-71de13374958",
    alt: "Vue aérienne de quartiers résidentiels au Bénin",
  },
  /** Ouvrages de droit sur une étagère — Krists Luhaers / Unsplash */
  livresDeDroit: {
    src: "https://images.unsplash.com/photo-1752697589128-f8e110a86af3",
    alt: "Ouvrages de droit alignés sur une étagère",
  },
  /** Relevés « payé » / « dû », calculatrice et lunettes — Pexels (photo 7111490) */
  creances: {
    src: "https://images.pexels.com/photos/7111490/pexels-photo-7111490.jpeg",
    alt: "Relevés de paiements dus et payés à côté d'une calculatrice",
  },
} as const;
