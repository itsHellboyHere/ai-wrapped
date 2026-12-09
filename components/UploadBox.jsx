'use client';

// UploadBox — file picker, folder picker and drag-and-drop (files or whole folders),
// with live progress and errors. Safari unzips downloads automatically, so folders matter.
import { useRef, useState } from 'react';

// Only files that can hold chats; skips images, audio and other export clutter
const USEFUL = /\.(zip|json|txt|html?)$/i;
const SKIP = /(^|\/)(archive_browser\.html|__MACOSX\/)/i;
const keep = (f) => USEFUL.test(f.name) && !SKIP.test(f.webkitRelativePath || f.name);

// Reads every file inside a dropped folder (Chrome, Safari, Edge, Firefox)
function readEntry(entry, out) {
  return new Promise((resolve) => {
    if (entry.isFile) {
      entry.file((f) => { out.push(f); resolve(); }, () => resolve());
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      const batch = () => reader.readEntries(async (entries) => {
        if (!entries.length) return resolve();
        for (const e of entries) await readEntry(e, out);
        batch(); // readEntries returns at most ~100 at a time
      }, () => resolve());
      batch();
    } else resolve();
  });
}

async function filesFromDrop(dt) {
  const items = [...(dt.items || [])];
  const entries = items.map((i) => (i.webkitGetAsEntry ? i.webkitGetAsEntry() : null)).filter(Boolean);
  if (!entries.length) return [...dt.files];
  const out = [];
  for (const e of entries) await readEntry(e, out);
  return out;
}

export default function UploadBox({ onFiles, onDemo, status, busy }) {
  const [over, setOver] = useState(false);
  const folderRef = useRef(null);

  const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
  const send = (list) => onFiles([...list].filter(keep));

  return (
    <div
      className={`drop${over ? ' over' : ''}`}
      onDragEnter={(e) => { stop(e); setOver(true); }}
      onDragOver={(e) => { stop(e); setOver(true); }}
      onDragLeave={(e) => { stop(e); setOver(false); }}
      onDrop={async (e) => { stop(e); setOver(false); send(await filesFromDrop(e.dataTransfer)); }}
    >
      <div className="row">
        <label className="btn" htmlFor="file">Upload my export</label>
        <input
          id="file"
          type="file"
          accept=".json,.zip,.html,.txt,application/json,application/zip,text/html,text/plain"
          multiple
          hidden
          onChange={(e) => { send(e.target.files); e.target.value = ''; }}
        />
        <button className="btn ghost" onClick={onDemo}>Try with sample data</button>
      </div>
      {/* Folder picker: for exports your browser already unzipped */}
      <input
        ref={folderRef}
        type="file"
        hidden
        // non-standard but supported by Chrome, Safari, Edge and Firefox
        {...{ webkitdirectory: '', directory: '' }}
        onChange={(e) => { send(e.target.files); e.target.value = ''; }}
      />
      <div className="hint">
        Pick or drop your export zip from any AI app. No need to unzip it. Already unzipped?{' '}
        <button type="button" className="linkbtn" onClick={() => folderRef.current?.click()}>Pick the folder instead</button>.
        For Claude, use <b>conversations-000.zip</b>. It&apos;s read on your device and never uploaded.
      </div>
      <div className={`prog${busy ? ' on' : ''}`}><i /></div>
      <div className="err" role="alert">{status}</div>
    </div>
  );
}
