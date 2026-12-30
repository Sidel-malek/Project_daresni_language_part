/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // 1 Mo par defaut : trop peu pour les examens et solutions en PDF
    serverActions: { bodySizeLimit: '50mb' },
  },
};

module.exports = nextConfig;
