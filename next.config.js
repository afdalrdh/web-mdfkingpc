/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Foto yang diunggah dari admin (Google Drive) dan tautan gambar eksternal lain
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'drive.google.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.tokopedia.net' },
      { protocol: 'https', hostname: '**' },
    ],
  },
  async redirects() {
    return [
      // Alamat bawaan Vercel dialihkan ke domain utama supaya Google hanya mengenal satu alamat.
      { source: '/:path*', has: [{ type: 'host', value: 'web-mdfkingpc.vercel.app' }], destination: 'https://www.mdfkingpc.store/:path*', permanent: true },
      { source: '/kontak', destination: '/tentang#lokasi', permanent: true },
      { source: '/blog', destination: '/artikel', permanent: true },
      { source: '/blog/:slug*', destination: '/artikel', permanent: true },
      { source: '/tentang-kami', destination: '/tentang', permanent: true },
      { source: '/testimoni', destination: '/tentang', permanent: true },
      { source: '/pemesanan', destination: '/cara-pesan', permanent: true },
      { source: '/rakit-pc', destination: '/layanan/upgrade-rakit-pc', permanent: true },
      { source: '/layanan/rakit-pc-gaming', destination: '/layanan/upgrade-rakit-pc', permanent: true },
      { source: '/pesanan-saya', destination: '/', permanent: false },
      { source: '/pengaturan-akun', destination: '/', permanent: false },
      { source: '/admin/cashflow', destination: '/admin/keuangan', permanent: false },
    ];
  },
  async headers() {
    return [{ source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
};

module.exports = nextConfig;
