import type { Config } from "tailwindcss";

/**
 * Charte « Lyko System » appliquée au site du Cabinet M Conseils :
 * bleu marine (#1E3A8A), cobalt (#2563EB), bleu ciel (#38BDF8) sur fond
 * bleu-gris très doux (#F3F6FB). Toutes les couleurs passent par des
 * variables CSS (voir globals.css) pour garder les modificateurs d'opacité.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        "bg-alt": "rgb(var(--bg-alt) / <alpha-value>)",
        raised: "rgb(var(--bg-raised) / <alpha-value>)",
        "raised-2": "rgb(var(--bg-raised-2) / <alpha-value>)",
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        brand: "rgb(var(--brand) / <alpha-value>)",
        "brand-light": "rgb(var(--brand-light) / <alpha-value>)",
        "brand-deep": "rgb(var(--brand-deep) / <alpha-value>)",
        sky: "rgb(var(--sky) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        "ink-dim": "rgb(var(--ink-dim) / <alpha-value>)",
        "ink-faint": "rgb(var(--ink-faint) / <alpha-value>)",
        wine: "rgb(var(--wine) / <alpha-value>)",
        success: "rgb(var(--success) / <alpha-value>)",
        warning: "rgb(var(--warning) / <alpha-value>)",
        dark: "rgb(var(--dark) / <alpha-value>)",
        "on-dark": "rgb(var(--on-dark) / <alpha-value>)",
        "on-dark-dim": "rgb(var(--on-dark-dim) / <alpha-value>)",
        whatsapp: "#25D366",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "10px",
        md: "12px",
        lg: "18px",
        xl: "24px",
        "2xl": "32px",
        full: "9999px",
      },
      maxWidth: {
        container: "1220px",
      },
      boxShadow: {
        card: "0 1px 2px rgb(15 23 42 / 0.04), 0 10px 30px -12px rgb(30 58 138 / 0.16)",
        raise: "0 30px 60px -20px rgb(30 58 138 / 0.35)",
        glow: "0 0 0 1px rgb(56 189 248 / 0.25), 0 18px 50px -10px rgb(37 99 235 / 0.45)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #38BDF8 100%)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(18px)" },
          to: { opacity: "1", transform: "none" },
        },
        "page-in": {
          from: { opacity: "0", transform: "translateY(12px)", filter: "blur(6px)" },
          to: { opacity: "1", transform: "none", filter: "none" },
        },
      },
      animation: {
        "fade-up": "fade-up .8s cubic-bezier(.16,1,.3,1) both",
        "page-in": "page-in .6s cubic-bezier(.16,1,.3,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
