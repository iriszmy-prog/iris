import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17252A",
        brand: { DEFAULT: "#176B67", dark: "#10514E", pale: "#EAF5F3" },
        sand: "#F6F3ED",
      },
      boxShadow: { soft: "0 10px 35px rgba(23, 37, 42, 0.08)" },
    },
  },
  plugins: [],
} satisfies Config;
