/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    // Use defaults
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
};

export default nextConfig;
