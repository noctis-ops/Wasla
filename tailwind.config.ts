import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#04030b",
        ink: "#07051a",
        deep: "#0d0b1f",
        card: "#131128",
        "card-2": "#191633",
        "card-3": "#201d3f",
        violet: "#7c3aed",
        "violet-2": "#8b5cf6",
        orchid: "#a78bfa",
        "orchid-light": "#c4b5fd",
        teal: "#0d9488",
        "teal-2": "#14b8a6",
        "teal-light": "#5eead4",
        amber: "#f59e0b",
        rose: "#e11d48",
        green: "#10b981",
        sky: "#38bdf8",
        t1: "#f0eeff",
        t2: "#c4bce8",
        t3: "#7c6fa8",
        t4: "#3d3560",
      },
      fontFamily: {
        sans: ["var(--font-tajawal)", "Tajawal", "sans-serif"],
        mono: ["var(--font-dm-mono)", "DM Mono", "monospace"],
      },
      borderRadius: {
        r1: "8px",
        r2: "12px",
        r3: "18px",
        r4: "24px",
        r5: "36px",
      },
      boxShadow: {
        glow: "0 0 40px rgba(124,58,237,0.35)",
        "glow-teal": "0 0 40px rgba(13,148,136,0.25)",
      },
      keyframes: {
        drift: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(30px,-30px) scale(1.1)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        drift: "drift 14s ease-in-out infinite",
        "fade-up": "fadeUp .5s ease-out both",
        ticker: "ticker 30s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
