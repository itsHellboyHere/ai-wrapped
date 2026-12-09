// Root layout — fonts, global styles and site-wide metadata (each page sets its own title/description/canonical).
import { display, body } from '@/lib/fonts';
import { SITE_URL } from '@/lib/format';
import { SITE_NAME, HOME_TITLE, HOME_DESCRIPTION } from '@/lib/seo';
import '@/styles/base.css';
import '@/styles/player.css';
import '@/styles/share.css';
import '@/styles/seo.css';
import '@/styles/mobile.css';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: 'CreatorMonk', url: 'https://creatormonk.in' }],
  creator: 'CreatorMonk',
  publisher: 'CreatorMonk',
  category: 'technology',
  formatDetection: { telephone: false, email: false, address: false },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  // Search Console: set GOOGLE_SITE_VERIFICATION in Vercel if you verify with the HTML tag method
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'black-translucent' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#12002e',
  colorScheme: 'dark',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
