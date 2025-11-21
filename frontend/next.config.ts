import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Turbopack configuration (Next.js 16 uses Turbopack by default)
  turbopack: {
    resolveAlias: {
      '@': path.resolve(__dirname, './'),
    },
  },
  // Webpack config for production builds (when not using Turbopack)
  webpack: (config, { isServer }) => {
    // Add externals for server-side only
    if (isServer) {
      config.externals.push('pino-pretty', 'lokijs', 'encoding')
    }
    // Ensure path aliases work in webpack
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, './'),
    }
    return config
  },
};

export default nextConfig;
