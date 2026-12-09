/**
 * Visuel de marque affiché quand un bien n'a pas encore de photo.
 * Plutôt qu'une photo qui ne correspond pas au bien (trompeur pour le
 * client), on montre une illustration claire selon le type de bien.
 */
export default function PropertyPlaceholder({
  type,
  label = "Photos bientôt disponibles",
}: {
  type: string;
  label?: string;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-brand via-brand-light to-sky">
      <div className="bg-grid-dark absolute inset-0 opacity-70" />
      <svg
        viewBox="0 0 200 150"
        className="absolute inset-x-0 bottom-0 mx-auto h-[78%] w-auto text-white/90"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {type === "parcelle" ? (
          <>
            <path d="M20 120 L70 95 L180 105 L130 135 Z" fill="white" fillOpacity="0.12" />
            <path d="M70 95 v-14 M180 105 v-14 M130 135 v-14 M20 120 v-14" />
            <path d="M70 81 l4 -6 l4 6 Z M180 91 l4 -6 l4 6 Z" fill="currentColor" />
            <path d="M40 140 Q100 128 170 140" strokeDasharray="4 6" opacity="0.6" />
          </>
        ) : type === "appartement" || type === "immeuble" || type === "bureau" ? (
          <>
            <rect x="60" y="30" width="56" height="110" rx="3" fill="white" fillOpacity="0.12" />
            <rect x="116" y="62" width="40" height="78" rx="3" fill="white" fillOpacity="0.08" />
            {[0, 1, 2, 3, 4].map((r) =>
              [0, 1, 2].map((c) => (
                <rect key={`${r}-${c}`} x={68 + c * 15} y={40 + r * 18} width="9" height="10" rx="1.5" fill="currentColor" fillOpacity={(r + c) % 3 === 0 ? 0.9 : 0.35} stroke="none" />
              ))
            )}
            <path d="M80 140 v-14 h16 v14" />
          </>
        ) : (
          <>
            <path d="M38 78 L100 32 L162 78" />
            <path d="M50 70 V140 H150 V70" fill="white" fillOpacity="0.12" />
            <rect x="88" y="100" width="24" height="40" rx="2" />
            <rect x="62" y="86" width="18" height="16" rx="2" fill="currentColor" fillOpacity="0.85" stroke="none" />
            <rect x="120" y="86" width="18" height="16" rx="2" fill="currentColor" fillOpacity="0.4" stroke="none" />
            <path d="M136 50 V36 h10 v22" />
          </>
        )}
        <path d="M0 141 H200" opacity="0.5" />
      </svg>
      {label ? <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur sm:text-[11px]">
        {label}
      </span> : null}
    </div>
  );
}
