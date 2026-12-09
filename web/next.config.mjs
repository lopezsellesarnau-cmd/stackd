/** @type {import('next').NextConfig} */
const nextConfig = {
  // The shop used to live at /components; it is the home page now
  async redirects() {
    return [
      { source: '/components', destination: '/', permanent: true },
      // Live dashboard was replaced by Atelier (9 dec 2026)
      { source: '/components/live-dashboard', destination: '/components/atelier', permanent: true },
    ]
  },
}
export default nextConfig
