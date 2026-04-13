import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      colors: {
        nav: "#0a0a0f",
        surface: "#111118",
        card: "#16161f",
        border: "#2a2a3a",
        muted: "#6b7280",
        brand: {
          50: "#f0f4ff",
          100: "#e0eaff",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
        },
        platform: {
          openai: "#10a37f",
          anthropic: "#d97706",
          gemini: "#4285f4",
          other: "#8b5cf6",
        },
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
