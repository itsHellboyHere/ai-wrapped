// slides.js — builds each story slide's markup and its colour palette.
window.W = window.W || {};
(function (W) {
  const esc = W.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = W.fmt = n => Math.round(n).toLocaleString('en-IN');
  const h12 = W.h12 = h => (h % 12 || 12) + (h < 12 ? ' am' : ' pm');
  const MON = W.MON;

  // [a, b, c, bg] per slide
  W.PAL = [
    ['#7b2cff','#ff2e9a','#2e6bff','#12002e'],
    ['#ff2e9a','#ff7a1a','#7b2cff','#2a0019'],
    ['#2e6bff','#00d4ff','#7b2cff','#000c33'],
    ['#9b5cff','#ff2e9a','#1b1bff','#0d0024'],
    ['#ff4fd8','#ffd23f','#ff2e9a','#2b0026'],
    ['#00d4ff','#2e6bff','#ff2e9a','#001a2e'],
    ['#ff2e9a','#7b2cff','#ffd23f','#1a002e'],
    ['#7b2cff','#00d4ff','#ff2e9a','#0d0024']
  ];

  // Decorative shapes, one per slide, slowly rotating behind the content
  const SH = [
    '<svg viewBox="0 0 200 200"><path fill="#fff" d="M100 0l18 70 70-18-52 48 52 48-70-18-18 70-18-70-70 18 52-48-52-48 70 18z"/></svg>',
    '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="none" stroke="#fff" stroke-width="18" stroke-dasharray="30 22"/></svg>',
    '<svg viewBox="0 0 200 200"><g fill="#fff">' + Array.from({ length: 6 }, (_, i) => `<rect x="${i * 34}" y="${100 - i * 15}" width="24" height="${40 + i * 30}" rx="12"/>`).join('') + '</g></svg>',
    '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="#fff" stroke-width="6"/><circle cx="100" cy="100" r="60" fill="none" stroke="#fff" stroke-width="6"/><circle cx="100" cy="100" r="30" fill="#fff"/></svg>',
    '<svg viewBox="0 0 200 200"><path fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" d="M10 100c20-40 40-40 60 0s40 40 60 0 40-40 60 0"/></svg>',
    '<svg viewBox="0 0 200 200"><rect x="20" y="20" width="160" height="160" rx="48" fill="none" stroke="#fff" stroke-width="14"/></svg>',
    '<svg viewBox="0 0 200 200"><path fill="#fff" d="M100 10c8 50 40 82 90 90-50 8-82 40-90 90-8-50-40-82-90-90 50-8 82-40 90-90z"/></svg>',
    '<svg viewBox="0 0 200 200"><path fill="#fff" d="M100 0l18 70 70-18-52 48 52 48-70-18-18 70-18-70-70 18 52-48-52-48 70 18z"/></svg>'
  ];
  const POS = ['right:-30%;top:-8%;width:90%', 'left:-35%;top:10%;width:95%', 'right:-25%;bottom:-10%;width:80%', 'right:-30%;top:4%;width:85%', 'left:-20%;bottom:2%;width:100%', 'right:-35%;bottom:-6%;width:90%', 'left:-30%;top:-10%;width:90%', 'right:-25%;top:-6%;width:80%'];
  const GHOST = ['2026', 'chats', 'peak', 'hours', 'topics', 'longest', 'you', 'wrapped'];
  W.decor = i => `<div class="shape" style="${POS[i]};aspect-ratio:1">${SH[i]}</div><div class="ghost-word" aria-hidden="true">${GHOST[i]}</div>`;

  const num = n => `<span data-n="${n}">0</span>`;

  W.build = function (d) {
    const mx = Math.max(...d.months, 1);
    const hourLine = d.peakH >= 22 || d.peakH <= 3 ? 'Night owl confirmed. The best ideas come after midnight.'
      : d.peakH <= 8 ? 'Early bird. You and AI were up before the chai.'
      : d.peakH <= 17 ? 'Office hours. AI was clearly part of the team.'
      : 'Evening sessions. Work done, curiosity on.';
    const pages = Math.round(d.words / 300);
    // 24-hour dial
    const hx = Math.max(...d.hours, 1);
    const spokes = d.hours.map((v, i) => {
      const a = (i / 24) * Math.PI * 2 - Math.PI / 2, r1 = 62, r2 = 62 + 34 * (v / hx) + 4;
      const x1 = 100 + Math.cos(a) * r1, y1 = 100 + Math.sin(a) * r1, x2 = 100 + Math.cos(a) * r2, y2 = 100 + Math.sin(a) * r2;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#fff" stroke-opacity="${i === d.peakH ? 1 : .4}" stroke-width="${i === d.peakH ? 8 : 5}" stroke-linecap="round"/>`;
    }).join('');

    return [
      { cls: 'intro', html: `<span class="chip">${esc(d.src)} · ${d.year}</span><div class="big"><span>Your</span><span>year</span><span>with AI.</span></div><p class="sub">It was a lot. Tap to see how much.</p>` },
      { html: `<p class="k">You started</p><div class="big">${num(d.n)}</div><p class="k">conversation${d.n === 1 ? '' : 's'} and sent <span class="pill">${fmt(d.um)}</span> message${d.um === 1 ? '' : 's'}.</p><p class="sub">That's ${fmt(d.words)} words typed. Around ${fmt(pages)} pages of a book.</p>` },
      { html: `<p class="k">Your biggest month was</p><h2 class="mid">${MON[d.peakM]}</h2><div class="months">${d.months.map((v, i) => `<div class="${i === d.peakM ? 'hi' : ''}"><b style="height:${Math.max(2, v / mx * 100)}%;animation-delay:${.3 + i * .05}s"></b>${MON[i][0]}</div>`).join('')}</div><p class="sub">${fmt(d.months[d.peakM])} conversations in ${MON[d.peakM]} alone.</p>` },
      { html: `<p class="k">You talked to AI most at</p><div class="dial"><svg viewBox="0 0 200 200">${spokes}</svg><div class="c">${h12(d.peakH)}</div></div><p class="sub">${hourLine} Favourite day: ${d.dayN}.</p>` },
      { html: `<p class="k">You kept coming back to</p><ol class="top5">${d.top.map(([w], i) => `<li><span>${i + 1}</span>${esc(w)}</li>`).join('') || '<li>Everything, honestly</li>'}</ol><p class="sub">Pulled from your conversation titles.</p>` },
      { html: `<p class="k">Your longest conversation</p><p class="quote">“${esc(d.longest.title.slice(0, 70))}”</p><div class="big" style="font-size:clamp(56px,10vh,100px)">${num(d.longest.msgs.length)}</div><p class="k">messages back and forth.</p><p class="sub">You showed up on ${fmt(d.days)} days. Best streak: ${d.streak} days in a row.</p>` },
      { cls: 'persona', html: `<p class="k">Your AI personality is</p><div class="badge"><i>${esc(d.glyph)}</i></div><h2 class="mid">${esc(d.name)}</h2><p class="sub" style="font-size:18px;color:#fff;max-width:22em">${esc(d.line)}</p>` },
      { html: `<div class="card"><span class="chip">AI Wrapped ${d.year}</span><h2 class="mid" style="font-size:clamp(26px,4vh,36px)">${esc(d.name)}</h2>
        <div class="grid2"><div><small>Conversations</small><strong>${fmt(d.n)}</strong></div><div><small>Messages</small><strong>${fmt(d.um)}</strong></div><div><small>Top month</small><strong>${MON[d.peakM]}</strong></div><div><small>Peak hour</small><strong>${h12(d.peakH)}</strong></div><div><small>Top topic</small><strong>${esc(d.top[0] ? d.top[0][0] : '—')}</strong></div><div><small>Best streak</small><strong>${d.streak} days</strong></div></div></div>
        <div class="acts"><button class="btn main" data-act="share">Share my Wrapped</button><button class="btn ghost" data-act="replay">Replay</button><button class="btn ghost" data-act="again">Try another file</button></div>` }
    ];
  };

  // Count numbers up from 0 for that kinetic feel
  W.countUp = function (root) {
    root.querySelectorAll('[data-n]').forEach(el => {
      const end = +el.dataset.n, t0 = performance.now(), dur = 1400;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) { el.textContent = fmt(end); return; }
      const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(end * e); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  };
})(window.W);
