import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        hotelGold: {
          50: "#fbf8eb",
          100: "#f4ebb9",
          200: "#eddba1",
          300: "#e4c679",
          400: "#dba74b",
          500: "#c7862a", // Premium Luxury Gold
          600: "#a96620",
          700: "#86491b",
          800: "#693717",
          900: "#532b14",
          950: "#301509",
        },
        navy: {
          50: "#f0f4f9",
          100: "#dbe5f2",
          200: "#bdcfe5",
          300: "#90acd2",
          400: "#5d82ba",
          500: "#3d629f",
          600: "#2d4c83",
          700: "#253d6c",
          800: "#21345c",
          900: "#1e294b", // Deep luxury navy
          950: "#10162b",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "sans-serif"],
        serif: ["Playfair Display", "Georgia", "serif"],
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
        premium: "0 20px 40px -15px rgba(0, 0, 0, 0.5)",
      },
    },
  },
  plugins: [],
};
export default config;
