/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@connector-hub/shared', '@connector-hub/ui']
};

export default nextConfig;
