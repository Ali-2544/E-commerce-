const { ALLOWED_IMAGE_HOSTS } = require('./image-hosts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // `next build` and `next dev` both write to .next by default. Running a build
  // while a dev server is up overwrites the chunks the dev server is serving,
  // which crashes it with "Cannot find module './<id>.js'" until .next is wiped.
  // Setting NEXT_DIST_DIR lets a build target its own folder and leave a running
  // dev server alone, e.g.:
  //   NEXT_DIST_DIR=.next-build npm run build
  // Unset (the normal case) everything uses .next exactly as before, so
  // `npm run build && npm start` keeps working with no extra setup.
  distDir: process.env.NEXT_DIST_DIR || '.next',

  images: {
    // Hosts we let the Next image optimizer fetch. Anything else still renders,
    // but unoptimized — see components/ui/SafeImage.tsx and image-hosts.js.
    remotePatterns: ALLOWED_IMAGE_HOSTS.map((hostname) => ({
      protocol: 'https',
      hostname,
      pathname: '/**',
    })),
  },
};

module.exports = nextConfig;
