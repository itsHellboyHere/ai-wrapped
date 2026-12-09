// AppLinks — internal links to every app's Wrapped page (helps visitors and search engines find them).
import Link from 'next/link';
import { APPS } from '@/lib/apps';

export default function AppLinks({ current }) {
  return (
    <section className="band wrap applinks" aria-labelledby="applinks-title" style={{ paddingTop: 0 }}>
      <h2 id="applinks-title">Get your Wrapped for every AI you use.</h2>
      <div className="applinks-row">
        {current && <Link href="/" className="appchip">AI Wrapped (all apps)</Link>}
        {APPS.filter((a) => a.slug !== current).map((a) => (
          <Link key={a.slug} href={`/${a.slug}`} className="appchip">{a.name} Wrapped 2026</Link>
        ))}
      </div>
    </section>
  );
}
