// sitemap.xml — home page plus every app page.
import { SITE_URL } from '@/lib/format';
import { APPS } from '@/lib/apps';
import { UPDATED } from '@/lib/seo';

export default function sitemap() {
  const lastModified = new Date(UPDATED);
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    ...APPS.map((a) => ({ url: `${SITE_URL}/${a.slug}`, lastModified, changeFrequency: 'weekly', priority: 0.8 })),
  ];
}
