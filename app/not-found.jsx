// 404 page
import Link from 'next/link';
import Background from '@/components/Background';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <>
    <Background />
    <main className="wrap notfound">
      <h1>This page isn&apos;t wrapped yet.</h1>
      <p>The link may be wrong or the page may have moved.</p>
      <Link className="btn" href="/">Get your AI Wrapped</Link>
    </main>
    </>
  );
}
