import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Pretendard"', "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "sans-serif"],
      },
      colors: {
        ink: "var(--color-text-main)",
        paper: "var(--color-bg)",
        card: "var(--color-card)",
        line: "var(--color-border)",
        mint: "var(--color-mint)",
        mintStrong: "var(--color-mint-strong)",
        coral: "var(--color-primary)",
        coralDark: "var(--color-primary-dark)",
        warning: "var(--color-warning-bg)",
        warningText: "var(--color-warning-text)",
        bluegray: "var(--color-text-sub)",
      },
      boxShadow: {
        soft: "0 12px 30px rgba(34, 36, 42, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
