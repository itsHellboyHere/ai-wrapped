'use client';

// ShareSheet — renders the story/post image and offers every way to share it.
import { useEffect, useRef, useState } from 'react';
import SocialButtons from './SocialButtons';
import { CloseIcon } from '../player/Icons';
import { drawCard, cardBlob } from '@/lib/card';
import { canvasFonts } from '@/lib/fonts';
import { nativeShare, saveImage, shareCaption } from '@/lib/share';

export default function ShareSheet({ data, onClose, toast }) {
  const [size, setSize] = useState('story');
  const [img, setImg] = useState(null); // { url, blob }
  const [canShare, setCanShare] = useState(false);
  const mainRef = useRef(null);

  useEffect(() => { setCanShare(!!navigator.share); mainRef.current?.focus(); }, []);

  // Draw the image whenever the size changes
  useEffect(() => {
    let alive = true, url;
    setImg(null);
    (async () => {
      const cv = await drawCard(data, size, canvasFonts);
      const blob = await cardBlob(cv);
      if (!alive) return;
      url = URL.createObjectURL(blob);
      setImg({ url, blob });
    })();
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [data, size]);

  // Esc closes the sheet (captured so the player doesn't close too)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const save = (afterShare) => {
    if (!img) return;
    try {
      saveImage(img.url, img.blob, data, size);
      toast(afterShare ? 'Image saved. Open your app and post it' : 'Image saved');
    } catch {
      toast('Long-press or right-click the image to save it');
    }
  };

  const share = async () => {
    if (!img) return;
    const r = await nativeShare(img.blob, data, size);
    if (r === 'shared') toast('Shared');
    else if (!r) save(true);
  };

  const instagram = async () => {
    if (!img) return;
    const r = await nativeShare(img.blob, data, size);
    if (!r) { save(true); toast('Image saved. Open Instagram and add it to your story'); }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(shareCaption(data)); toast('Copied. Paste it anywhere'); }
    catch { toast('Copy blocked here. Select and copy the text instead'); }
  };

  return (
    <div className="sheet on" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="panel" style={{ position: 'relative' }}>
        <button className="ic closeSheet" aria-label="Close share" onClick={onClose}><CloseIcon /></button>

        <div className="shot">
          {img
            ? <img src={img.url} alt={`Your AI Wrapped ${size} image`} />
            : <div className="prog on" style={{ width: '60%' }}><i /></div>}
        </div>

        <div className="side">
          <h3 id="sheetTitle">Share your Wrapped</h3>
          <p>Pick a size, then post it anywhere.</p>

          <div className="seg" role="group" aria-label="Image size">
            <button aria-pressed={size === 'story'} onClick={() => setSize('story')}>Story 9:16</button>
            <button aria-pressed={size === 'post'} onClick={() => setSize('post')}>Post 1:1</button>
          </div>

          <div className="primary">
            {canShare ? (
              <>
                <button className="btn main" ref={mainRef} onClick={share}>Share to your apps</button>
                <button className="btn ghost" onClick={() => save(false)}>Save image</button>
              </>
            ) : (
              <button className="btn main" ref={mainRef} onClick={() => save(false)}>Save image</button>
            )}
          </div>

          <SocialButtons data={data} onInstagram={instagram} />

          <button className="btn ghost" onClick={copy} style={{ width: '100%', marginTop: 12 }}>Copy caption and link</button>
          <p className="tip">
            On your phone, &quot;Share to your apps&quot; opens the share menu with Instagram Stories, WhatsApp, Snapchat and the rest.
            On a computer, save the image and upload it.
          </p>
        </div>
      </div>
    </div>
  );
}
