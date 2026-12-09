'use client';

// UploadBox — file picker + drag-and-drop zone with live progress and errors.
import { useState } from 'react';

export default function UploadBox({ onFiles, onDemo, status, busy }) {
  const [over, setOver] = useState(false);

  const stop = (e) => { e.preventDefault(); e.stopPropagation(); };

  return (
    <div
      className={`drop${over ? ' over' : ''}`}
      onDragEnter={(e) => { stop(e); setOver(true); }}
      onDragOver={(e) => { stop(e); setOver(true); }}
      onDragLeave={(e) => { stop(e); setOver(false); }}
      onDrop={(e) => { stop(e); setOver(false); onFiles(e.dataTransfer.files); }}
    >
      <div className="row">
        <label className="btn" htmlFor="file">Upload my export</label>
        <input
          id="file"
          type="file"
          accept=".json,.zip,.html,application/json,application/zip,text/html"
          multiple
          hidden
          onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }}
        />
        <button className="btn ghost" onClick={onDemo}>Try with sample data</button>
      </div>
      <div className="hint">
        Pick or drop your export zip from any AI app. No need to unzip it. For Claude, use <b>conversations-000.zip</b>.
        It&apos;s read on your device and never uploaded.
      </div>
      <div className={`prog${busy ? ' on' : ''}`}><i /></div>
      <div className="err" role="alert">{status}</div>
    </div>
  );
}
