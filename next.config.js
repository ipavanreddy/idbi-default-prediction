/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Serve local PNGs (IDBI emblem/logo) as-is — avoids Netlify's image-optimization
  // function, one less thing to break on deploy. Images are small and static.
  images: { unoptimized: true },
};

module.exports = nextConfig;
