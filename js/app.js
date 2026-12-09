// app.js — wires upload, the story player and navigation together.
(function (W) {
  const $ = s => document.querySelector(s);
  let D = null, cur = 0, timer = null, slides = [], left = 0, started = 0;
  const DUR = 7000;

  W.toast = function (t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2600); };

  function setPal(i) {
    const p = W.PAL[i % W.PAL.length], r = document.documentElement.style;
    ['--a', '--b', '--c', '--bg'].forEach((k, j) => r.setProperty(k, p[j]));
  }

  function arm(ms) { clearTimeout(timer); left = ms; started = performance.now(); timer = setTimeout(() => show(cur + 1), ms); }

  function show(i) {
    if (i >= slides.length) return;
    cur = Math.max(0, i); setPal(cur);
    const s = slides[cur];
    $('#stage').innerHTML = W.decor(cur) + `<div class="slide ${s.cls || ''}">${s.html}</div>`;
    $('#bars').innerHTML = slides.map((_, j) => `<div class="bar ${j < cur ? 'done' : j === cur ? 'now' : ''}"><i></i></div>`).join('');
    $('#frame').classList.remove('paused');
    W.countUp($('#stage'));
    const last = cur === slides.length - 1;
    $('#tapL').style.display = $('#tapR').style.display = last ? 'none' : '';
    clearTimeout(timer);
    if (!last) arm(DUR);
  }

  function open(d) {
    D = d; slides = W.build(d);
    $('#player').classList.add('on'); document.body.classList.add('playing');
    $('#src').textContent = 'AI Wrapped ' + d.year;
    show(0); $('#close').focus();
  }
  function close() { clearTimeout(timer); $('#player').classList.remove('on'); document.body.classList.remove('playing'); setPal(0); }

  function pause() { if (cur === slides.length - 1) return; clearTimeout(timer); left = Math.max(400, left - (performance.now() - started)); $('#frame').classList.add('paused'); }
  function resume() { if (!$('#frame').classList.contains('paused')) return; $('#frame').classList.remove('paused'); arm(left); }

  function loadZip() {
    return window.JSZip ? Promise.resolve() : new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      s.onload = ok; s.onerror = () => no(new Error('Could not load the zip reader. Unzip the export and drop conversations.json instead.'));
      document.head.appendChild(s);
    });
  }

  // Reads files in a background worker so big exports (100+ MB) don't freeze the page.
  // Falls back to reading on the page if the browser blocks workers.
  function viaWorker(files, say) {
    return new Promise((ok, no) => {
      let w;
      try { w = new Worker('js/worker.js'); } catch (e) { return no(Object.assign(new Error('no worker'), { fallback: true })); }
      w.onmessage = e => {
        const m = e.data;
        if (m.type === 'say') say(m.text);
        else if (m.type === 'done') { w.terminate(); ok(m.items); }
        else { w.terminate(); no(Object.assign(new Error(m.message), { manifest: m.manifest, fallback: m.fallback })); }
      };
      w.onerror = e => { e.preventDefault(); w.terminate(); no(Object.assign(new Error('worker failed'), { fallback: true })); };
      w.postMessage(files);
    });
  }

  let busy = false;
  async function handle(files) {
    files = [...files]; if (!files.length || busy) return;
    busy = true;
    const er = $('#err'), pr = $('#prog'), say = t => { er.textContent = t; };
    pr.classList.add('on');
    try {
      let items;
      try { items = await viaWorker(files, say); }
      catch (e) { if (!e.fallback) throw e; items = await W.readFiles(files, say, loadZip); }
      say('Almost there…');
      await new Promise(r => setTimeout(r, 30));
      er.textContent = ''; open(W.compute(W.parse(items)));
    } catch (e) {
      er.textContent = /memory|allocation|range/i.test(e.message || '') ? 'This export is too big for this browser tab. Try Chrome on a computer, or drop only the conversations file.' : e.message;
    }
    pr.classList.remove('on'); busy = false;
  }

  // events
  $('#file').onchange = e => { handle(e.target.files); e.target.value = ''; };
  document.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => open(W.compute(W.sample())));
  const dz = $('#drop');
  ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('over'); }));
  dz.addEventListener('drop', e => handle(e.dataTransfer.files));

  $('#tapL').onclick = () => show(cur - 1); $('#tapR').onclick = () => show(cur + 1);
  $('#prev').onclick = () => show(cur - 1); $('#next').onclick = () => show(cur + 1);
  $('#close').onclick = close;
  $('#shareTop').onclick = () => { pause(); W.openShare(D); };
  $('#stage').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'share') W.openShare(D);
    if (b.dataset.act === 'replay') show(0);
    if (b.dataset.act === 'again') close();
  });
  const fr = $('#frame');
  fr.addEventListener('pointerdown', e => { if (e.target.closest('.acts,.ic,.nav')) return; pause(); });
  fr.addEventListener('pointerup', () => { if (!$('#sheet').classList.contains('on')) resume(); });
  document.addEventListener('keydown', e => {
    if (!$('#player').classList.contains('on') || $('#sheet').classList.contains('on')) return;
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'Escape') close();
  });
  const obs = new MutationObserver(() => { if (!$('#sheet').classList.contains('on') && $('#player').classList.contains('on')) resume(); });
  obs.observe($('#sheet'), { attributes: true, attributeFilter: ['class'] });
})(window.W);
