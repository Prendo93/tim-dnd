import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Retro RPG palette
        parchment: "#f1e3c4",
        parchmentDark: "#d8c290",
        ink: "#1a1208",
        rpgNavy: "#1b1438",
        rpgNavyDark: "#0d0820",
        rpgGold: "#f5c518",
        rpgGoldDim: "#9a7a0c",
        rpgRed: "#c0392b",
        rpgGreen: "#5fa052",
        rpgPurple: "#7e3f9a",
        rpgBlue: "#3a6ea5",
      },
      fontFamily: {
        pixel: ["var(--font-press-start)", "monospace"],
      },
      animation: {
        "dice-roll": "dice-roll 0.6s ease-out",
        "fade-in": "fade-in 0.4s ease-out",
        "shake": "shake 0.4s ease-in-out",
      },
      keyframes: {
        "dice-roll": {
          "0%": { transform: "rotate(0deg) scale(1)" },
          "25%": { transform: "rotate(180deg) scale(1.2)" },
          "50%": { transform: "rotate(360deg) scale(0.9)" },
          "75%": { transform: "rotate(540deg) scale(1.1)" },
          "100%": { transform: "rotate(720deg) scale(1)" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "shake": {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-2px)" },
          "75%": { transform: "translateX(2px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
