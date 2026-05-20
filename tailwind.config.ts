import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette ViHealth.vn — Magenta chính + Blue accent
        brand: {
          DEFAULT: "#EC008C", // Magenta — màu chính
          dark: "#A8005F",
          light: "#FDE4F1",
          50:  "#FFF0F8",
          100: "#FDE4F1",
          200: "#FBC3DE",
          300: "#F88AC1",
          400: "#F2479C",
          500: "#EC008C",
          600: "#C70077",
          700: "#A8005F",
          800: "#7C0046",
          900: "#580032",
        },
        // Accent — blue (tagline)
        accent: {
          DEFAULT: "#00A6E5",
          dark: "#0077A8",
          light: "#E0F4FC",
          50:  "#F0FAFE",
          100: "#E0F4FC",
          200: "#B8E5F8",
          300: "#7CD0F1",
          400: "#3DB8E9",
          500: "#00A6E5",
          600: "#0089C0",
          700: "#0077A8",
          800: "#005A7E",
          900: "#003F5A",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      maxWidth: {
        content: "1200px",
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
      },
      letterSpacing: {
        widest: "0.25em",
      },
    },
  },
  plugins: [],
};

export default config;
