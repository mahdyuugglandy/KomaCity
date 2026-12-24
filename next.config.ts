import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: { remotePatterns: [{ protocol: 'https', hostname: 'mc-heads.net' }] },
  experimental: { optimizePackageImports: ['lucide-react'] }
};

export default nextConfig;
