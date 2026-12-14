/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pg: {
          slate: "#405580",
          indigo: "#434777",
          violet: "#534789",
          steel: "#657DAA",
          azure: "#6581C9",
          cyan: "#87DDDD",
          canvas: "#0B1120",
          surface: "#121A2E",
          card: "#17223B",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        glow: "0 0 30px -6px rgba(135, 221, 221, 0.25)",
        card: "0 14px 40px -14px rgba(8, 12, 26, 0.7)",
      },
    },
  },
  plugins: [],
};
