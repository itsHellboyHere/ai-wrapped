// share.js — share sheet: native share (Instagram, WhatsApp, etc.), save image, and one-tap social links.
window.W = window.W || {};
(function (W) {
  const $ = s => document.querySelector(s);
  let data = null, fmtName = 'story', blob = null, url = '';

  const shareText = d => `I'm "${d.name}" — ${W.fmt(d.n)} AI chats in ${d.year}. What's your AI personality?`;
  const link = () => window.WRAPPED_URL || (location.protocol.startsWith('http') ? location.href.split('#')[0] : '');

  async function render() {
    $('#shot').innerHTML = '<div class="prog on" style="width:60%"><i></i></div>';
    const cv = await W.drawCard(data, fmtName);
    blob = await W.cardBlob(cv);
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    $('#shot').innerHTML = `<img src="${url}" alt="Your AI Wrapped ${fmtName} image">`;
    setLinks();
  }

  function setLinks() {
    const t = encodeURIComponent(shareText(data)), u = encodeURIComponent(link());
    const both = encodeURIComponent(shareText(data) + (link() ? ' ' + link() : ''));
    const L = {
      whatsapp: `https://wa.me/?text=${both}`,
      x: `https://twitter.com/intent/tweet?text=${t}${u ? '&url=' + u : ''}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u || encodeURIComponent('https://' + W.siteLabel())}`,
      telegram: `https://t.me/share/url?url=${u}&text=${t}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u || encodeURIComponent('https://' + W.siteLabel())}`
    };
    document.querySelectorAll('[data-net]').forEach(a => { if (L[a.dataset.net]) a.href = L[a.dataset.net]; });
  }

  function file() { return new File([blob], `my-ai-wrapped-${data.year}-${fmtName}.png`, { type: 'image/png' }); }

  // Native share sheet: on phones this lists Instagram Stories, WhatsApp, Snapchat, etc.
  async function nativeShare(silentFallback) {
    const f = file();
    try {
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        await navigator.share({ files: [f], text: shareText(data) + (link() ? ' ' + link() : '') });
        W.toast('Shared'); return true;
      }
    } catch (e) { if (e && e.name === 'AbortError') return true; }
    if (!silentFallback) save(true);
    return false;
  }

  function save(fromShare) {
    try {
      const a = document.createElement('a'); a.href = url; a.download = file().name;
      document.body.appendChild(a); a.click(); a.remove();
      W.toast(fromShare ? 'Image saved. Open your app and post it' : 'Image saved. If nothing downloaded, long-press the image');
    } catch (e) { W.toast('Long-press or right-click the image to save it'); }
  }

  async function instagram() {
    // Instagram has no web share link, so we hand the image to the phone's share sheet
    const ok = await nativeShare(true);
    if (!ok) { save(true); W.toast('Image saved. Open Instagram, add it to your story'); }
  }

  async function copyLink() {
    const t = shareText(data) + (link() ? ' ' + link() : '');
    try { await navigator.clipboard.writeText(t); W.toast('Copied. Paste it anywhere'); } catch (e) { W.toast('Copy blocked here. Select and copy the text instead'); }
  }

  W.openShare = function (d) {
    data = d; $('#sheet').classList.add('on'); document.body.style.overflow = 'hidden';
    // Phones get the native share menu; desktops just save the image
    $('#sheetMain').textContent = navigator.share ? 'Share to your apps' : 'Save image';
    $('#sheetSave').hidden = !navigator.share;
    render(); setTimeout(() => $('#sheetMain').focus(), 50);
  };
  W.closeShare = function () { $('#sheet').classList.remove('on'); document.body.style.overflow = ''; };

  document.addEventListener('DOMContentLoaded', () => {
    $('#sheetMain').onclick = () => nativeShare(false);
    $('#sheetSave').onclick = () => save(false);
    $('#sheetIg').onclick = instagram;
    $('#sheetCopy').onclick = copyLink;
    $('#sheetClose').onclick = W.closeShare;
    $('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') W.closeShare(); });
    document.querySelectorAll('.seg button').forEach(b => b.onclick = () => {
      fmtName = b.dataset.fmt;
      document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
      render();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#sheet').classList.contains('on')) { e.stopPropagation(); W.closeShare(); } }, true);
  });
})(window.W);
