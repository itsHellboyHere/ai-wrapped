// card.js — draws the shareable image (Story 1080x1920 or Post 1080x1080) on a canvas.
import { MON, fmt, h12, SITE_LABEL } from './format';

function grain(ctx, w, h) {
  const n = document.createElement('canvas'); n.width = n.height = 256;
  const g = n.getContext('2d'), img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 22; }
  g.putImageData(img, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(n, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
}
function blob(ctx, x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, col + '00');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}
function wrap(ctx, text, x, y, maxW, lh, maxLines) {
  const words = String(text).split(' '); let line = '', lines = [];
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line); lines = lines.slice(0, maxLines || 9);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return y + lines.length * lh;
}
function pill(ctx, x, y, text, font, padX, h, bg, fg) {
  ctx.font = font; const w = ctx.measureText(text).width + padX * 2;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.fillText(text, x + padX, y + h / 2 + 2); ctx.textBaseline = 'alphabetic';
}

export async function drawCard(d, fmtName, fonts) {
  // wait for fonts, but never longer than 1.2s
  try { await Promise.race([Promise.all([`900 80px ${D}`, `700 40px ${D}`, `800 40px ${B}`, `600 40px ${B}`].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1200))]); } catch (e) {}
  const story = fmtName !== 'post', w = 1080, h = story ? 1920 : 1080;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'), M = MON;
  const D = fonts.display, B = fonts.body;

  // background mesh
  c.fillStyle = '#12002e'; c.fillRect(0, 0, w, h);
  const lg = c.createLinearGradient(0, 0, w, h); lg.addColorStop(0, '#7b2cff'); lg.addColorStop(1, '#12002e');
  c.fillStyle = lg; c.fillRect(0, 0, w, h);
  blob(c, w * .15, h * .08, w * .9, '#ff2e9a');
  blob(c, w * .95, h * .7, w * .9, '#2e6bff');
  blob(c, w * .2, h * .95, w * .6, '#ffd23f');
  // star burst
  c.save(); c.translate(w * .88, story ? 300 : 170); c.rotate(.3); c.globalAlpha = .18; c.fillStyle = '#fff';
  c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 90 : 260, a = i * Math.PI / 8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore();
  grain(c, w, h);

  const X = 84, inner = w - X * 2; c.fillStyle = '#fff';
  pill(c, X, story ? 110 : 70, 'AI Wrapped ' + (d.year === 'all' ? 'all time' : d.year), `700 34px ${D}`, 28, 72, 'rgba(0,0,0,.28)', '#fff');

  let y = story ? 420 : 230;
  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `800 44px ${B}`; c.fillText('My AI personality', X, y);
  c.fillStyle = '#fff'; c.font = `900 ${story ? 112 : 84}px ${D}`;
  y = wrap(c, d.name, X, y + (story ? 130 : 100), inner, story ? 122 : 92, 3);
  if (story) { c.font = `600 42px ${B}`; c.fillStyle = 'rgba(255,255,255,.85)'; y = wrap(c, d.line, X, y + 20, inner, 58, 2); }
  // trait chips (story only)
  // only if there's room above the stats grid (it starts at y≈1072)
  if (story && d.traits && d.traits.length && y + 90 < 1040) {
    let cx = X; const cy = y + 26;
    for (const tr of d.traits) {
      c.font = `800 34px ${B}`; const w = c.measureText(tr).width + 48;
      if (cx + w > X + inner) break;
      pill(c, cx, cy, tr, `800 34px ${B}`, 24, 64, 'rgba(255,255,255,.16)', '#fff');
      cx += w + 14;
    }
    y = cy + 64;
  }

  const stats = [['Conversations', fmt(d.n)], ['Messages', fmt(d.um)], ['Top month', M[d.peakM]], ['Peak hour', h12(d.peakH)], ['Top topic', d.top[0] ? d.top[0][0] : '—'], ['Best streak', d.streak + ' days']];
  const cols = story ? 2 : 3, rows = Math.ceil(stats.length / cols), boxH = story ? 190 : 150, gap = 24;
  const gridH = rows * boxH + (rows - 1) * gap;
  const gy = h - (story ? 230 : 120) - gridH;
  const bw = (inner - gap * (cols - 1)) / cols;
  stats.forEach(([k, v], i) => {
    const bx = X + (i % cols) * (bw + gap), by = gy + Math.floor(i / cols) * (boxH + gap);
    c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.roundRect(bx, by, bw, boxH, 34); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.font = `800 ${story ? 32 : 28}px ${B}`; c.fillText(k, bx + 32, by + (story ? 62 : 52));
    c.fillStyle = '#fff'; let fs = story ? 64 : 50; c.font = `900 ${fs}px ${D}`;
    while (c.measureText(v).width > bw - 64 && fs > 30) { fs -= 4; c.font = `900 ${fs}px ${D}`; }
    c.fillText(v, bx + 32, by + (story ? 144 : 116));
  });

  c.fillStyle = '#fff'; c.font = `700 ${story ? 36 : 30}px ${D}`;
  c.fillText('Get yours at ' + SITE_LABEL, X, h - (story ? 110 : 56));
  return cv;
}

export const cardBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'));
