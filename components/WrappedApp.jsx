'use client';

// WrappedApp — top-level client component: landing page, story player and share sheet.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Background from './Background';
import Header from './Header';
import Hero from './Hero';
import Ribbon from './Ribbon';
import HowItWorks from './HowItWorks';
import Privacy from './Privacy';
import Footer from './Footer';
import FAQ from './FAQ';
import AppLinks from './AppLinks';
import Toast from './Toast';
import StoryPlayer from './player/StoryPlayer';
import ShareSheet from './share/ShareSheet';
import { loadFiles } from '@/lib/loadFiles';
import { parse } from '@/lib/parsers';
import { compute, sample } from '@/lib/stats';
import { setPalette } from '@/lib/theme';

// app: optional per-app content from lib/apps.js; faq: FAQ items (also used for structured data)
export default function WrappedApp({ app, faq = [] }) {
  const [parsed, setParsed] = useState(null);
  const [year, setYear] = useState(null);
  const data = useMemo(() => (parsed ? compute(parsed, year) : null), [parsed, year]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  const showToast = useCallback((text) => {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }, []);

  const handleFiles = useCallback(async (fileList) => {
    const files = [...fileList];
    if (busy) return;
    if (!files.length) {
      setStatus('No export files found there. Pick the zip, or the folder your browser unzipped it into.');
      return;
    }
    setBusy(true);
    try {
      const items = await loadFiles(files, setStatus);
      setStatus('Almost there…');
      await new Promise((r) => setTimeout(r, 30));
      setStatus('');
      setYear(null);
      setParsed(parse(items));
    } catch (e) {
      const msg = e && e.message ? e.message : 'Could not read this file.';
      setStatus(/out of memory|allocation failed|invalid string length|array buffer allocation|maximum call stack/i.test(msg) ? 'This export is too big for this browser tab. Try Chrome on a computer, or drop only the conversations file.' : msg);
    }
    setBusy(false);
  }, [busy]);

  const playSample = useCallback(() => { setYear(null); setParsed(sample()); }, []);

  const close = useCallback(() => {
    setShareOpen(false);
    setParsed(null);
    setPalette(0);
  }, []);

  // Hide the landing page behind the player
  useEffect(() => {
    document.body.classList.toggle('playing', !!data);
  }, [data]);

  return (
    <>
      <Background />
      <main>
        <Header onDemo={playSample} />
        <Hero
          lines={app?.h1}
          lede={app?.lede}
          onFiles={handleFiles}
          onDemo={playSample}
          status={status}
          busy={busy}
        />
        <Ribbon />
        <HowItWorks app={app} />
        <Privacy />
        {faq.length > 0 && <FAQ items={faq} />}
        <AppLinks current={app?.slug} />
        <Footer />
      </main>

      {data && (
        <StoryPlayer
          key={String(data.year)}
          data={data}
          onYear={setYear}
          paused={shareOpen}
          onClose={close}
          onShare={() => setShareOpen(true)}
        />
      )}
      {data && shareOpen && <ShareSheet data={data} onClose={() => setShareOpen(false)} toast={showToast} />}
      <Toast text={toast} />
    </>
  );
}
