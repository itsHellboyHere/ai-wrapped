// Footer — credits plus links to every app page.
import Link from 'next/link';
import { APPS } from '@/lib/apps';

export default function Footer() {
  return (
    <footer className="wrap foot">
      <nav className="foot-links" aria-label="Wrapped for each AI app">
        <Link href="/">AI Wrapped</Link>
        {APPS.map((a) => <Link key={a.slug} href={`/${a.slug}`}>{a.name} Wrapped</Link>)}
      </nav>
      <span>AI Wrapped 2026. Not affiliated with OpenAI, Anthropic, Google, xAI, DeepSeek, Meta or any AI company.</span>
      <span>Made by <a href="https://creatormonk.in">CreatorMonk</a></span>
    </footer>
  );
}
