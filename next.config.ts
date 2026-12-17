import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Dev-only: Next 16 refuses /_next/* chunks for origins not listed here.
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  // This app is its own root even when checked out inside another project.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
