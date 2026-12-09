/**
 * Quartier stylisé : les bâtiments s'élèvent, puis les fenêtres s'allument
 * une à une, en boucle. 100 % SVG + CSS (aucune ressource externe).
 */
const BUILDINGS = [
  { x: 0, w: 70, h: 120, roof: "flat" },
  { x: 64, w: 54, h: 170, roof: "flat" },
  { x: 112, w: 90, h: 92, roof: "house" },
  { x: 196, w: 60, h: 210, roof: "flat" },
  { x: 250, w: 80, h: 140, roof: "flat" },
  { x: 324, w: 100, h: 104, roof: "house" },
  { x: 418, w: 58, h: 240, roof: "flat" },
  { x: 470, w: 76, h: 160, roof: "flat" },
  { x: 540, w: 96, h: 98, roof: "house" },
  { x: 630, w: 62, h: 190, roof: "flat" },
  { x: 686, w: 84, h: 130, roof: "flat" },
  { x: 764, w: 100, h: 110, roof: "house" },
  { x: 858, w: 62, h: 200, roof: "flat" },
  { x: 914, w: 86, h: 150, roof: "flat" },
] as const;

const H = 300;

export default function Skyline({ className = "" }: { className?: string }) {
  let windowIndex = 0;
  return (
    <svg
      viewBox={`0 0 1000 ${H}`}
      preserveAspectRatio="xMidYMax slice"
      className={`skyline ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky-bld" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E40AF" />
          <stop offset="1" stopColor="#0B1533" />
        </linearGradient>
      </defs>
      {BUILDINGS.map((b, i) => {
        const top = H - b.h;
        const cols = Math.max(2, Math.floor((b.w - 16) / 16));
        const rows = Math.max(1, Math.floor((b.h - (b.roof === "house" ? 40 : 24)) / 22));
        const windows = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = windowIndex++;
            // Toutes les fenêtres ne s'allument pas : rythme pseudo-aléatoire stable.
            if ((idx * 7) % 5 === 0) continue;
            windows.push(
              <rect
                key={`${r}-${c}`}
                className="win"
                style={{ ["--i" as string]: (idx * 13) % 23 }}
                x={b.x + 10 + c * ((b.w - 20) / cols) + 2}
                y={top + (b.roof === "house" ? 34 : 16) + r * 22}
                width={Math.min(9, (b.w - 20) / cols - 4)}
                height="11"
                rx="1.5"
              />
            );
          }
        }
        return (
          <g key={i} className="rise" style={{ ["--i" as string]: i }}>
            {b.roof === "house" ? (
              <path
                d={`M${b.x} ${top + 24} L${b.x + b.w / 2} ${top} L${b.x + b.w} ${top + 24} V${H} H${b.x} Z`}
                fill="url(#sky-bld)"
                stroke="rgba(56,189,248,0.35)"
                strokeWidth="1"
              />
            ) : (
              <rect x={b.x} y={top} width={b.w} height={b.h} fill="url(#sky-bld)" stroke="rgba(56,189,248,0.35)" strokeWidth="1" />
            )}
            {windows}
          </g>
        );
      })}
    </svg>
  );
}
