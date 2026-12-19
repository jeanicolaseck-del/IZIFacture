import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {(phase: string) => import("next").NextConfig} */
const nextConfig = (phase) => ({
  // Keep dev artifacts separate from production builds so running `npm run build`
  // never invalidates CSS/JS chunks for an active `npm run dev` server.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  experimental: {
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
  },
});

export default nextConfig;
