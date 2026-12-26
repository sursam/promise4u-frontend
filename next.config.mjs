/** @type {import('next').NextConfig} */
const nextConfig = {
  skipTrailingSlashRedirect: true,
  devIndicators: false,
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/about.html', destination: '/about-us', permanent: true },
      { source: '/services.html', destination: '/services', permanent: true },
      { source: '/packages.html', destination: '/care-plans', permanent: true },
      { source: '/faq.html', destination: '/faq', permanent: true },
      { source: '/contact.html', destination: '/contact-us', permanent: true },
      { source: '/reviews.html', destination: '/reviews', permanent: true },
      { source: '/blog-grid.html', destination: '/articles', permanent: true },
      { source: '/blog-list.html', destination: '/articles', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: '127.0.0.1' },
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: '127.0.0.1' },
      { protocol: 'https', hostname: 'localhost' },
      { protocol: 'https', hostname: '192.168.2.246' },
      { protocol: 'https', hostname: 'eclickprojects.com' },
    ],
  },
  turbopack: {},
};

export default nextConfig;
