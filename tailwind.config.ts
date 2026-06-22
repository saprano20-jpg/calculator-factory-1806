import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101314",
        paper: "#f7f5ef",
        line: "#d8d2c3",
        mint: "#34d399",
        amber: "#f4b860",
        steel: "#4b6267"
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"]
      },
      boxShadow: {
        panel: "0 22px 70px rgba(16, 19, 20, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
