import type { MetadataRoute } from 'next';

const baseUrl = process.env.NEXTAUTH_URL ?? 'http://localhost:3000';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/account', '/checkout', '/cart', '/order/', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
