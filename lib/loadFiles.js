// loadFiles.js — reads dropped files in a background worker,
// falling back to the main thread if the browser blocks workers.
import { readFiles } from './reader';

export function loadFiles(files, say) {
  return new Promise((resolve, reject) => {
    let worker;
    const fallback = () => readFiles(files, say).then(resolve, reject);

    try {
      worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    } catch {
      fallback();
      return;
    }

    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'say') say(m.text);
      else if (m.type === 'done') { worker.terminate(); resolve(m.items); }
      else { worker.terminate(); reject(Object.assign(new Error(m.message), { manifest: m.manifest })); }
    };
    worker.onerror = (e) => {
      if (e.preventDefault) e.preventDefault();
      worker.terminate();
      fallback();
    };
    worker.postMessage(files);
  });
}
