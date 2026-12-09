// seo.js — page metadata and structured data (JSON-LD) builders.
import { SITE_URL } from './format';

export const SITE_NAME = 'AI Wrapped';
export const HOME_TITLE = 'AI Wrapped 2026: Your Year with ChatGPT, Claude & Gemini';
export const HOME_DESCRIPTION =
  'Your year with ChatGPT, Claude, Gemini and more, wrapped. Get your chat stats, peak hour, top topics and AI personality. Free, private, runs in your browser.';
export const UPDATED = '2026-12-09';

const OG_IMAGE = { url: '/og.jpg', width: 1200, height: 630, alt: 'AI Wrapped 2026: your year with AI as shareable story cards' };

// Next.js metadata object for a page
export function pageMetadata({ title, description, path = '/' }) {
  const url = SITE_URL + (path === '/' ? '' : path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      title,
      description,
      url,
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
  };
}

// Structured data
export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: ['AI Wrapped 2026', 'ChatGPT Wrapped', 'Claude Wrapped'],
  url: SITE_URL + '/',
  publisher: { '@type': 'Organization', name: 'CreatorMonk', url: 'https://creatormonk.in' },
});

export const appLd = ({ name, description, path = '/' }) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name,
  description,
  url: SITE_URL + (path === '/' ? '/' : path),
  applicationCategory: 'LifestyleApplication',
  operatingSystem: 'Any (web browser)',
  browserRequirements: 'Requires JavaScript',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  image: SITE_URL + '/og.jpg',
  creator: { '@type': 'Organization', name: 'CreatorMonk', url: 'https://creatormonk.in' },
});

export const faqLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

export const breadcrumbLd = (crumbs) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    item: SITE_URL + (c.path === '/' ? '/' : c.path),
  })),
});
