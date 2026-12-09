// robots.txt — allow everything and point crawlers to the sitemap.
import { SITE_URL } from '@/lib/format';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
