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
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          DEFAULT: "#F07B1D",
          hover: "#D96A10",
          soft: "#FFF4EB",
          border: "#FBD5B5",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F5F5F6",
          subtle: "#F9FAFB",
        },
        line: {
          DEFAULT: "#E5E7EB",
          subtle: "#F3F4F6",
        },
        ink: {
          DEFAULT: "#111827",
          label: "#374151",
          muted: "#6B7280",
          subtle: "#9CA3AF",
        },
        status: {
          paidBg: "#ECFDF5",
          paidText: "#047857",
          paidBorder: "#A7F3D0",
          sentBg: "#FFF4EB",
          sentText: "#C25808",
          sentBorder: "#FBD5B5",
          draftBg: "#F3F4F6",
          draftText: "#4B5563",
          draftBorder: "#E5E7EB",
          overdueBg: "#FEF2F2",
          overdueText: "#B91C1C",
          overdueBorder: "#FECACA",
        },
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(17, 24, 39, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
