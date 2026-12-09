// worker.js — background thread that reads big exports without freezing the page.
importScripts('parsers.js', 'reader.js');

const loadZip = async () => {
  if (self.JSZip) return;
  try { importScripts('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'); }
  catch (e) { const err = new Error('zip reader blocked in worker'); err.fallback = true; throw err; }
};

self.onmessage = async e => {
  try {
    const items = await self.W.readFiles(e.data, text => postMessage({ type: 'say', text }), loadZip);
    postMessage({ type: 'done', items });
  } catch (err) {
    postMessage({ type: 'error', message: err && err.message ? err.message : 'Could not read this file.', manifest: !!(err && err.manifest), fallback: !!(err && err.fallback) });
  }
};
