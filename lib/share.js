// share.js — caption text, social share links and the native share / save helpers.
import { fmt, SITE_URL } from './format';

export const shareText = (d) => `I'm "${d.name}" — ${fmt(d.n)} AI chats in ${d.year}. What's your AI personality?`;

export const shareCaption = (d) => `${shareText(d)} ${SITE_URL}`;

export function socialLinks(d) {
  const t = encodeURIComponent(shareText(d));
  const u = encodeURIComponent(SITE_URL);
  const both = encodeURIComponent(shareCaption(d));
  return {
    whatsapp: `https://wa.me/?text=${both}`,
    x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${t}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
  };
}

const fileFor = (blob, d, size) => new File([blob], `my-ai-wrapped-${d.year}-${size}.png`, { type: 'image/png' });

// Opens the phone's share menu (Instagram Stories, WhatsApp, Snapchat…). Returns true if handled.
export async function nativeShare(blob, d, size) {
  const file = fileFor(blob, d, size);
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: shareCaption(d) });
      return 'shared';
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancelled';
  }
  return false;
}

export function saveImage(url, blob, d, size) {
  const a = document.createElement('a');
  a.href = url;
  a.download = fileFor(blob, d, size).name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
