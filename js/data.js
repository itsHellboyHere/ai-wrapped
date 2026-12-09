// data.js — reads ChatGPT / Claude exports and turns them into yearly stats.
window.W = window.W || {};
(function (W) {
  const STOP = new Set('a an the and or for to of in on with how what why is are my your i me you it this that from by at as be do does can new help using use make about vs into need want get chat conversation untitled request question best way some more not ki ka ke se me hai kya kaise aur'.split(' '));
  const CATS = {
    code: ['code','python','react','api','bug','error','django','flutter','javascript','js','sql','server','deploy','app','function','css','html','next','git','docker','script','database','debug','webhook'],
    write: ['write','email','essay','story','caption','post','blog','letter','rewrite','poem','copy','article','cold'],
    learn: ['explain','learn','understand','math','history','science','study','exam','notes','concept','theory'],
    biz: ['business','marketing','startup','sales','pricing','plan','client','pitch','strategy','revenue','ads','seo','brand','agency'],
    design: ['design','logo','ui','ux','color','font','poster','image','figma','layout','website','landing'],
    life: ['recipe','travel','workout','diet','gift','trip','health','food','movie','book','music','gym','goa']
  };
  const PERS = {
    code: ['The Builder', 'You treated AI like a senior dev on speed dial. Ship first, debug later.', '</>'],
    write: ['The Wordsmith', 'Drafts, rewrites, captions. AI was your favourite editor all year.', 'Aa'],
    learn: ['The Curious Mind', 'You asked why, then why again. Your AI was a 24/7 tutor.', '?!'],
    biz: ['The Hustler', 'Pitches, plans and pricing. AI was basically your co-founder.', '₹'],
    design: ['The Visionary', 'Colours, layouts, logos. You made AI your creative director.', '✦'],
    life: ['The Life Optimiser', 'Trips, recipes, workouts. AI was your personal concierge.', '☀'],
    other: ['The Explorer', 'No single lane. You took AI everywhere and tried everything.', '∞']
  };
  W.MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  // Export reading lives in parsers.js (W.extract / W.parse).

  W.compute = function ({ convs, src }) {
    const yc = {}; convs.forEach(c => { const y = new Date(c.t).getFullYear(); yc[y] = (yc[y] || 0) + 1; });
    const year = yc[2026] ? 2026 : Math.max(...Object.keys(yc).map(Number));
    const cs = convs.filter(c => new Date(c.t).getFullYear() === year);
    const months = Array(12).fill(0), hours = Array(24).fill(0), wd = Array(7).fill(0), days = new Set();
    let um = 0, words = 0, longest = cs[0];
    const freq = {}, cat = { code: 0, write: 0, learn: 0, biz: 0, design: 0, life: 0 };
    for (const c of cs) {
      const d = new Date(c.t); months[d.getMonth()]++;
      days.add(d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate());
      for (const m of c.msgs) {
        if (!m.u) continue; um++; words += m.w;
        const md = new Date(m.t); hours[md.getHours()]++; wd[md.getDay()]++;
      }
      if (c.msgs.length > longest.msgs.length) longest = c;
      for (const w of c.title.toLowerCase().split(/[^a-z0-9+#]+/)) {
        if (w.length < 3 || STOP.has(w)) continue;
        freq[w] = (freq[w] || 0) + 1;
        for (const k in CATS) if (CATS[k].includes(w)) cat[k]++;
      }
    }
    if (!um) cs.forEach(c => hours[new Date(c.t).getHours()]++);
    const sorted = [...days].map(s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b, c).getTime(); }).sort((a, b) => a - b);
    let streak = sorted.length ? 1 : 0, run = 1;
    for (let i = 1; i < sorted.length; i++) { run = Math.round((sorted[i] - sorted[i - 1]) / 864e5) === 1 ? run + 1 : 1; streak = Math.max(streak, run); }
    const peakM = months.indexOf(Math.max(...months)), peakH = hours.indexOf(Math.max(...hours));
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const best = Object.entries(cat).sort((a, b) => b[1] - a[1])[0];
    const key = best[1] ? best[0] : 'other';
    let [name, line, glyph] = PERS[key];
    if (peakH >= 22 || peakH <= 3) name = name.replace('The ', 'The Midnight ');
    else if (peakH >= 5 && peakH <= 8) name = name.replace('The ', 'The Sunrise ');
    const dayN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][wd.indexOf(Math.max(...wd))];
    return { src, year, n: cs.length, um, words, months, hours, peakM, peakH, days: days.size, streak, top, longest, name, line, glyph, dayN };
  };

  // Believable demo data so people can try it without an export.
  W.sample = function () {
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const T = ['Fix Django CORS error','Flutter state management','Write Instagram caption','Pricing plan for agency','Explain transformers simply','Next.js deploy on Vercel','Logo ideas for client','WhatsApp API webhook','React animation bug','Cold email to client','SEO audit checklist','Python script for CSV','Goa trip plan','Gym workout split','Landing page design','Docker compose setup','Marketing plan for startup','Explain vector databases','Figma auto layout','Debug API timeout'];
    const out = [], wM = [3,4,5,6,5,7,8,9,7,10,12,6], tot = wM.reduce((a, b) => a + b);
    for (let i = 0; i < 1400; i++) {
      let m = 0, x = r() * tot; while (x > wM[m]) { x -= wM[m]; m++; }
      const h = r() < .45 ? (22 + Math.floor(r() * 4)) % 24 : 10 + Math.floor(r() * 12);
      const d = new Date(2026, m, 1 + Math.floor(r() * 28), h, Math.floor(r() * 60));
      const n = 2 + Math.floor(r() * r() * 60), msgs = [];
      for (let k = 0; k < n; k++) msgs.push({ u: k % 2 === 0, t: d.getTime() + k * 60000, w: 8 + Math.floor(r() * 60) });
      out.push({ title: T[Math.floor(r() * T.length)], t: d.getTime(), msgs });
    }
    return { convs: out, src: 'Sample' };
  };
})(window.W);
