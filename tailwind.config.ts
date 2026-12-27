import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: "#070709",
          soft: "#0E0F13",
          card: "#12141A",
          border: "#1E212B",
        },
        lime: {
          iron: "#C6FF00",
          hover: "#D7FF45",
          dark: "#98C700",
        },
      },
      fontFamily: {
        display: ["var(--font-barlow-condensed)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      backgroundImage: {
        "radial-lime":
          "radial-gradient(600px circle at 50% 0%, rgba(198,255,0,0.12), transparent 60%)",
        "grid-pattern":
          "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
      },
      animation: {
        "slow-zoom": "slowZoom 22s ease-in-out infinite alternate",
        "pulse-lime": "pulseLime 3s ease-in-out infinite",
        marquee: "marquee 28s linear infinite",
      },
      keyframes: {
        slowZoom: {
          "0%": { transform: "scale(1.0)" },
          "100%": { transform: "scale(1.09)" },
        },
        pulseLime: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "0.95" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
