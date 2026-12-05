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
        brand: {
          50: "#f0f5fa",
          100: "#e1ecf5",
          200: "#c3daeb",
          300: "#95bfdc",
          400: "#609ecb",
          500: "#3b82b6",
          600: "#2a6797",
          700: "#22537b",
          800: "#1e4666",
          900: "#1b3c56",
          950: "#102538",
        },
        paper: {
          50: "#faf9f7",
          100: "#f5f3ef",
          200: "#eae6de",
          300: "#d9d2c4",
          400: "#c4baa6",
          500: "#a99c85",
        },
        coral: {
          50: "#fdf3f0",
          100: "#fbe4de",
          200: "#f7c9bd",
          400: "#ea7d67",
          500: "#e0634b",
          600: "#d14e36",
          700: "#b33d28",
        },
      },
      fontFamily: {
        serif: ["Merriweather", "Georgia", "Cambria", "Times New Roman", "serif"],
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      keyframes: {
        progress: {
          "0%": { width: "0%", marginLeft: "0%" },
          "50%": { width: "60%", marginLeft: "20%" },
          "100%": { width: "0%", marginLeft: "100%" },
        },
      },
      animation: {
        progress: "progress 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
