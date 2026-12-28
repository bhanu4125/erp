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
        canvas: "#F3F4F8",
        card: "#FFFFFF",
        cardBorder: "#E5E7EB",
        stepperPanel: "#F8F9FA",
        tabActive: "#00C0EF",
        editGreen: "#15803D",
        editGreenHover: "#166534",
        headingOrange: "#EA580C",
        accentOrange: "#E67E22",
        stepperBlue: "#1D4ED8",
        academicNavy: "#1E3A8A",
        toastGreen: "#5CB85C",
        sidebarGreen: "#15803D",
      },
      fontFamily: {
        serif: ["Merriweather", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.06)",
        elevated: "0 10px 25px rgba(15, 23, 42, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
