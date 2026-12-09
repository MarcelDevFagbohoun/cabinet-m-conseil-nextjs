import type { Config } from "tailwindcss";

/**
 * Palette d'origine du Cabinet M Conseils : cuivre (#8D4B00) sur fond crème.
 * Toutes les couleurs passent par des variables CSS (voir globals.css)
 * pour garder les modificateurs d'opacité.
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
        card: "0 10px 30px -12px rgba(141,75,0,0.10)",
        raise: "0 22px 48px -18px rgba(141,75,0,0.22)",
        glow: "0 10px 30px -12px rgba(141,75,0,0.25)",
      },
      backgroundImage: {
        // Aplat (les anciens dégradés sont remplacés par la couleur de marque)
        "brand-gradient": "linear-gradient(#8D4B00, #8D4B00)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "none" },
        },
        "page-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up .6s cubic-bezier(.22,1,.36,1) both",
        "page-in": "page-in .35s ease both",
      },
    },
  },
  plugins: [],
};

export default config;
