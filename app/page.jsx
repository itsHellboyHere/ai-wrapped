// Home page — AI Wrapped for every app.
import WrappedApp from '@/components/WrappedApp';
import JsonLd from '@/components/seo/JsonLd';
import { faqFor } from '@/lib/faq';
import { pageMetadata, websiteLd, appLd, faqLd, HOME_TITLE, HOME_DESCRIPTION } from '@/lib/seo';

export const metadata = pageMetadata({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/' });

export default function Page() {
  const faq = faqFor(null);
  return (
    <>
      <JsonLd data={websiteLd()} />
      <JsonLd data={appLd({ name: 'AI Wrapped 2026', description: HOME_DESCRIPTION, path: '/' })} />
      <JsonLd data={faqLd(faq)} />
      <WrappedApp faq={faq} />
    </>
  );
}
