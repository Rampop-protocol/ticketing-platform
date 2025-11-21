import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Turbopack configuration (Next.js 16 uses Turbopack by default)
  turbopack: {
    resolveAlias: {
      '@': path.resolve(__dirname, './'),
    },
  },
  // Webpack config for build-time (Turbopack handles dev server)
  webpack: (config) => {
    config.externals.push('pino-pretty', 'lokijs', 'encoding')
    // Ensure path aliases work in webpack
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, './'),
    }
    return config
  },
};

export default nextConfig;
