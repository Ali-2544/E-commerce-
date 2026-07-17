// Single source of truth for image hosts that Next.js is allowed to OPTIMIZE.
// Required by next.config.js (CommonJS) and imported by components/ui/SafeImage.
//
// Why an allowlist rather than `hostname: '**'`:
// /_next/image is a PUBLIC endpoint. Allowing every host would turn this server
// into an open image proxy that anyone could use to fetch and re-serve arbitrary
// remote content at our bandwidth expense.
//
// Images from hosts NOT on this list still render — SafeImage falls back to an
// unoptimized <img>, so an admin can paste a URL from any shop without the page
// crashing. Add a host here only when you want Next to optimize/cache it.
//
// Patterns support a leading `**.` wildcard (matches any subdomain), which
// Next's remotePatterns understands directly.

/** @type {string[]} */
const ALLOWED_IMAGE_HOSTS = [
  'images.unsplash.com',
  // Vercel Blob public URLs live on a per-store subdomain, e.g.
  // https://<id>.public.blob.vercel-storage.com/... — allow them all so admin
  // uploads served from Blob get optimized in production.
  '**.public.blob.vercel-storage.com',
];

/**
 * @param {string} hostname
 * @returns {boolean}
 */
function isAllowedImageHost(hostname) {
  return ALLOWED_IMAGE_HOSTS.some((pattern) => {
    if (pattern.startsWith('**.')) {
      const suffix = pattern.slice(3);
      return hostname === suffix || hostname.endsWith('.' + suffix);
    }
    return hostname === pattern;
  });
}

module.exports = { ALLOWED_IMAGE_HOSTS, isAllowedImageHost };
