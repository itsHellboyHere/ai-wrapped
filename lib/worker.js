// worker.js — background thread that reads big exports without freezing the page.
import { readFiles } from './reader';

self.onmessage = async (e) => {
  try {
    const items = await readFiles(e.data, (text) => self.postMessage({ type: 'say', text }));
    self.postMessage({ type: 'done', items });
  } catch (err) {
    self.postMessage({
      type: 'error',
      message: err && err.message ? err.message : 'Could not read this file.',
      manifest: !!(err && err.manifest),
    });
  }
};
