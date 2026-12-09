// App pages — /chatgpt-wrapped, /claude-wrapped, /gemini-wrapped, /grok-wrapped, /deepseek-wrapped.
// Built as static pages at build time; any other slug returns 404.
import { notFound } from 'next/navigation';
import WrappedApp from '@/components/WrappedApp';
import JsonLd from '@/components/seo/JsonLd';
import { APPS, getApp } from '@/lib/apps';
import { faqFor } from '@/lib/faq';
import { pageMetadata, appLd, faqLd, breadcrumbLd } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return APPS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) return {};
  return pageMetadata({ title: app.title, description: app.description, path: `/${app.slug}` });
}

export default async function AppPage({ params }) {
  const { slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();
  const faq = faqFor(app);
  return (
    <>
      <JsonLd data={appLd({ name: `${app.name} Wrapped 2026`, description: app.description, path: `/${app.slug}` })} />
      <JsonLd data={faqLd(faq)} />
      <JsonLd data={breadcrumbLd([{ name: 'AI Wrapped', path: '/' }, { name: `${app.name} Wrapped`, path: `/${app.slug}` }])} />
      <WrappedApp app={app} faq={faq} />
    </>
  );
}
