/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      // İşletme bazlı booking sayfası: /b/[slug] → booking.html
      // Slug, booking.html içinde JS ile URL'den okunur ve API'ye geçirilir.
      { source: '/b/:slug', destination: '/booking.html' },
    ];
  },
};

export default nextConfig;
