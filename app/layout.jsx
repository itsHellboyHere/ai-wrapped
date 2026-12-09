import { display, body } from '@/lib/fonts';
import { SITE_URL } from '@/lib/format';
import '@/styles/base.css';
import '@/styles/player.css';
import '@/styles/share.css';

const title = "AI Wrapped 2026 — what's your AI personality?";
const description =
  'Drop your ChatGPT, Claude, Gemini or any AI chat export and get your year with AI as shareable story cards. Private, runs in your browser.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'AI Wrapped 2026',
  description: 'Your year with ChatGPT, Claude, Gemini and more, wrapped. Find your AI personality and share it to your story.',
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: 'AI Wrapped',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'AI Wrapped 2026' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
};

export const viewport = {
  themeColor: '#12002e',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
