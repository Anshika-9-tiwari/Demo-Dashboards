import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["'Inter'", "ui-sans-serif", "system-ui"], mono: ["'JetBrains Mono'", "monospace"] },
    },
  },
  plugins: [],
};
export default config;