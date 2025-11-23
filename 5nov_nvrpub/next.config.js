/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Warning: This allows production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },
  async redirects() {
    return [
      // Redirect base book path to the app TOC page
      {
        source: '/books/:isbn',
        destination: '/content/book/:isbn',
        permanent: false,
      },
      // Ensure static chapter HTML routes to the chapter viewer
      {
        source: '/books/:isbn/chapter/ch:ch.html',
        destination: '/content/book/:isbn/chapter/:ch',
        permanent: false,
      },
      // Prelims HTML to viewer
      {
        source: '/books/:isbn/preliminary/prelims.html',
        destination: '/content/book/:isbn/chapter/preliminary',
        permanent: false,
      },
      // Index HTML to viewer
      {
        source: '/books/:isbn/index/index.html',
        destination: '/content/book/:isbn/chapter/index',
        permanent: false,
      },
    ]
  },
  async rewrites() {
    return [
      // Map public chapter HTML to themed chapter viewer route
      {
        source: '/books/:isbn/chapter/ch:ch.html',
        destination: '/content/book/:isbn/chapter/:ch',
      },
      // Prelims
      {
        source: '/books/:isbn/preliminary/prelims.html',
        destination: '/content/book/:isbn/chapter/preliminary',
      },
      // Index
      {
        source: '/books/:isbn/index/index.html',
        destination: '/content/book/:isbn/chapter/index',
      },
    ]
  },
}

module.exports = nextConfig
