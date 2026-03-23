import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Ocultar el botón de desarrollo con la "N"
  devIndicators: false,
};

export default nextConfig;
