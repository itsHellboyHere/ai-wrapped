// stats.js — turns conversations into a full yearly recap, plus believable sample data.
// Everything runs in the browser. Prompt text (msg.x) is read to find topics, manners,
// questions, code and language, then thrown away with the page.

import { MON } from './format';

// ---------- word lists ----------
const STOP = new Set(`a an the and or but if then else for to of in on at by with from into onto over under about as is are was were be been being am
i me my mine we us our you your yours he she it its they them their this that these those there here what which who whom whose when where why how
do does did done doing can could should would will shall may might must have has had having not no nor so too very just also only than such
some any all each every both few more most other same own again further once up down out off above below between through during before after
get got make made use using used want need help please thanks thank hey hi hello ok okay yes yeah yep sure like also give tell show let know
new one two three first last next way thing things something anything everything lot lots much many really actually still even well good best
chat conversation untitled request question answer response reply text message write rewrite explain create add fix change update
ki ka ke ko se me mein hai hain tha thi the kya kaise kyu kyun kyon nahi nahin na kar karo karna kare karu bhai yaar mujhe mera meri mere
tum tera tu aap apna ye yeh woh wo kuch aur toh to bata batao banao chahiye accha acha thik theek matlab samajh kaam abhi kab kaha kahan
jaldi hoga hogi raha rahi sakta sakte ek do teen hi bhi par pe isme usme iska uska
right dont doesnt didnt isnt arent wasnt cant wont wouldnt shouldnt couldnt im ive youre theyre its now then same check try again sure exactly
maybe still yet already instead without within ago able look looks looking think thought see seen going gonna wanna kind sort bit
shorter longer better make makes making work works working worked done start started keep put take took come came say said ask asked
export default const return import function class true false null undefined div span var let await async public static void props
https http www com org html json src href
muse fluffy claude chatgpt gemini deepseek grok copilot perplexity mistral find time cool nice great awesome fine wait`.split(/\s+/));

const HINGLISH = new Set(`hai hain kya kaise kyu kyun kyon nahi nahin kar karo karna kare karu bhai yaar mujhe mera meri mere tum tera aap apna
ye yeh woh kuch aur toh bata batao banao chahiye accha acha thik theek matlab samajh kaam abhi kab kaha kahan jaldi hoga hogi raha rahi sakta
sakte isme usme iska uska kaisa kitna dekho dekh sun suno bol bolo`.split(/\s+/));

const CATS = {
  code: ['code', 'coding', 'python', 'react', 'api', 'bug', 'error', 'django', 'flutter', 'dart', 'javascript', 'typescript', 'js', 'ts', 'sql', 'server',
    'deploy', 'app', 'function', 'css', 'html', 'nextjs', 'next.js', 'git', 'github', 'docker', 'script', 'database', 'debug', 'webhook', 'backend', 'frontend',
    'node', 'npm', 'vercel', 'aws', 'firebase', 'supabase', 'json', 'regex', 'linux', 'terminal', 'build', 'component', 'endpoint', 'query', 'model', 'swift'],
  write: ['write', 'email', 'essay', 'story', 'caption', 'post', 'blog', 'letter', 'rewrite', 'poem', 'copy', 'article', 'cold', 'linkedin', 'tweet',
    'headline', 'script', 'proposal', 'summary', 'summarize', 'translate', 'grammar', 'paragraph', 'bio', 'resume', 'cv'],
  learn: ['explain', 'learn', 'understand', 'math', 'maths', 'history', 'science', 'study', 'exam', 'notes', 'concept', 'theory', 'physics', 'chemistry',
    'biology', 'formula', 'meaning', 'difference', 'definition', 'course', 'tutorial', 'algorithm', 'dsa', 'calculus', 'statistics'],
  biz: ['business', 'marketing', 'startup', 'sales', 'pricing', 'plan', 'client', 'clients', 'pitch', 'strategy', 'revenue', 'ads', 'seo', 'brand',
    'agency', 'invoice', 'lead', 'leads', 'customer', 'customers', 'growth', 'funnel', 'campaign', 'profit', 'gst', 'investor', 'meeting'],
  design: ['design', 'logo', 'ui', 'ux', 'color', 'colour', 'font', 'poster', 'image', 'figma', 'layout', 'website', 'landing', 'banner', 'thumbnail',
    'mockup', 'icon', 'animation', 'gradient', 'typography', 'palette', 'illustration', 'photo', 'video', 'reel'],
  life: ['recipe', 'travel', 'workout', 'diet', 'gift', 'trip', 'health', 'food', 'movie', 'book', 'music', 'gym', 'goa', 'relationship', 'friend',
    'birthday', 'sleep', 'money', 'budget', 'shopping', 'car', 'phone', 'game', 'cricket', 'football', 'weather'],
};
const CAT_SHORT = { code: 'Coding', write: 'Writing', learn: 'Learning', biz: 'Business', design: 'Design', life: 'Life' };
const CAT_LABEL = { code: 'Building and coding', write: 'Writing', learn: 'Learning', biz: 'Business and marketing', design: 'Design and visuals', life: 'Everyday life' };
const PERS = {
  code: ['The Builder', 'You treated AI like a senior dev on speed dial. Ship first, debug later.', '</>'],
  write: ['The Wordsmith', 'Drafts, rewrites, captions. AI was your favourite editor all year.', 'Aa'],
  learn: ['The Curious Mind', 'You asked why, then why again. Your AI was a 24/7 tutor.', '?!'],
  biz: ['The Hustler', 'Pitches, plans and pricing. AI was basically your co-founder.', '₹'],
  design: ['The Visionary', 'Colours, layouts, logos. You made AI your creative director.', '✦'],
  life: ['The Life Optimiser', 'Trips, recipes, workouts. AI was your personal concierge.', '☀'],
  other: ['The Explorer', 'No single lane. You took AI everywhere and tried everything.', '∞'],
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const RX = {
  please: /\b(please|pls|plz|plss|kripya)\b/i,
  thanks: /\b(thanks|thank\s*you|thankyou|thx|ty|tysm|dhanyavaad|shukriya)\b/i,
  sorry: /\b(sorry|my bad|apologies)\b/i,
  question: /\?|^\s*(why|how|what|when|where|who|which|can|could|should|is|are|do|does|kya|kaise|kyu|kyun)\b/i,
  why: /\b(why|kyu|kyun|kyon)\b/gi,
  code: /```|\b(def|function|const|let|import|return|class|select|console\.log|print\(|public static|async|await)\b|=>|<\/?[a-z][a-z0-9-]*[^>]*>|Traceback|Exception|\bError:/i,
  deva: /[ऀ-ॿ]/,
  word: /[a-z][a-z0-9+#.]*[a-z0-9+#]|[a-z]{2,}/g,
};

const dayKey = (t) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
// File paths and links (attachments like workspace/user/media/…jpg, URLs) aren't topics
const stripPaths = (s) => String(s || '').replace(/https?:\/\/\S+|\S*[\\/]\S*|\[[^\]]*\]/g, ' ');
const tokens = (s) => (stripPaths(s).toLowerCase().match(RX.word) || []).filter((w) => w.length >= 3 && w.length <= 24 && !STOP.has(w) && !/^\d/.test(w));

// Which year to show first: always this year (it's AI Wrapped 2026) if there's any chat in it,
// otherwise All time. Older years stay one tap away in the switcher.
function pickYear(counts, now = new Date().getFullYear()) {
  return counts[now] ? now : 'all';
}

export function compute({ convs, src }, yearSel) {
  // ----- year -----
  const yc = {};
  for (const c of convs) { const y = new Date(c.t).getFullYear(); yc[y] = (yc[y] || 0) + 1; }
  const years = Object.keys(yc).map(Number).sort((a, b) => b - a);
  const defaultYear = pickYear(yc);
  const year = yearSel === 'all' ? 'all' : years.includes(+yearSel) ? +yearSel : defaultYear;
  const thisYearCount = yc[new Date().getFullYear()] || 0;
  const cs = year === 'all' ? convs : convs.filter((c) => new Date(c.t).getFullYear() === year);

  // ----- counts -----
  const months = Array(12).fill(0), hours = Array(24).fill(0), wd = Array(7).fill(0);
  const perDay = new Map(), days = new Set(), sources = {};
  let um = 0, am = 0, words = 0, textMsgs = 0, longestPrompt = 0;
  let please = 0, thanks = 0, sorry = 0, questions = 0, whys = 0, code = 0, hinglish = 0, deva = 0, night = 0, early = 0, weekend = 0;
  let longest = cs[0], first = cs[0], est = false;
  const docFreq = new Map(), phraseFreq = new Map(), catConvs = { code: 0, write: 0, learn: 0, biz: 0, design: 0, life: 0 };

  for (const c of cs) {
    const d0 = new Date(c.t);
    months[d0.getMonth()]++;
    sources[c.src] = (sources[c.src] || 0) + 1;
    if (c.est) est = true;
    if (c.msgs.length > longest.msgs.length) longest = c;
    if (c.t < first.t) first = c;

    const convTok = new Set(tokens(c.title)), convPhr = new Set();
    let budget = 4000; // chars per chat used for topics (keeps big exports fast)
    for (const m of c.msgs) {
      if (!m.u) { am++; continue; }
      um++; words += m.w;
      const md = new Date(m.t), h = md.getHours(), dk = dayKey(m.t);
      hours[h]++; wd[md.getDay()]++;
      days.add(dk); perDay.set(dk, (perDay.get(dk) || 0) + 1);
      if (h >= 22 || h <= 3) night++;
      if (h >= 5 && h <= 8) early++;
      if (md.getDay() === 0 || md.getDay() === 6) weekend++;
      if (m.w > longestPrompt) longestPrompt = m.w;

      const x = m.x;
      if (!x) continue;
      textMsgs++;
      if (RX.please.test(x)) please++;
      if (RX.thanks.test(x)) thanks++;
      if (RX.sorry.test(x)) sorry++;
      if (RX.question.test(x)) questions++;
      whys += (x.match(RX.why) || []).length;
      if (RX.code.test(x)) code++;
      if (RX.deva.test(x)) deva++;
      const lower = x.toLowerCase();
      let hi = 0;
      for (const w of lower.split(/[^a-z]+/)) if (HINGLISH.has(w) && ++hi >= 2) break;
      if (hi >= 2) hinglish++;

      if (budget > 0) {
        const part = lower.slice(0, Math.min(budget, 1500));
        budget -= part.length;
        const tk = tokens(part);
        for (let i = 0; i < tk.length; i++) {
          convTok.add(tk[i]);
          if (i && tk[i] !== tk[i - 1]) convPhr.add(tk[i - 1] + ' ' + tk[i]);
        }
      }
    }
    // topics count once per chat, so one long chat can't dominate
    for (const w of convTok) docFreq.set(w, (docFreq.get(w) || 0) + 1);
    for (const p of convPhr) phraseFreq.set(p, (phraseFreq.get(p) || 0) + 1);
    // category of this chat
    let best = null, bestN = 0;
    for (const k in CATS) { let n = 0; for (const w of CATS[k]) if (convTok.has(w)) n++; if (n > bestN) { bestN = n; best = k; } }
    if (best) catConvs[best]++;
  }
  if (!um) cs.forEach((c) => { const d = new Date(c.t); hours[d.getHours()]++; wd[d.getDay()]++; days.add(dayKey(c.t)); });

  // ----- streak -----
  const sorted = [...days].sort((a, b) => a - b).map((k) => new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100).getTime());
  let streak = sorted.length ? 1 : 0, run = 1;
  for (let i = 1; i < sorted.length; i++) { run = Math.round((sorted[i] - sorted[i - 1]) / 864e5) === 1 ? run + 1 : 1; streak = Math.max(streak, run); }

  // ----- peaks -----
  const peakM = months.indexOf(Math.max(...months));
  const peakH = hours.indexOf(Math.max(...hours));
  const dayN = WEEKDAYS[wd.indexOf(Math.max(...wd))];
  let busiest = null;
  for (const [k, n] of perDay) if (!busiest || n > busiest.n) busiest = { k, n };
  const busiestDay = busiest ? { date: new Date(Math.floor(busiest.k / 10000), Math.floor(busiest.k / 100) % 100 - 1, busiest.k % 100), n: busiest.n } : null;

  // ----- topics -----
  const minDocs = cs.length >= 30 ? 3 : 2;
  const top = [...docFreq.entries()].filter(([, n]) => n >= Math.min(minDocs, cs.length)).sort((a, b) => b[1] - a[1]).slice(0, 5);
  // phrases: merge reversed pairs ("gpt prompt" = "prompt gpt"), skip ones that repeat a single word
  const seenPairs = new Set();
  const phrases = [...phraseFreq.entries()].filter(([, n]) => n >= minDocs).sort((a, b) => b[1] - a[1])
    .filter(([p]) => { const k = p.split(' ').sort().join(' '); if (seenPairs.has(k)) return false; seenPairs.add(k); return true; }).slice(0, 3);

  // ----- categories -----
  const catTotal = Object.values(catConvs).reduce((a, b) => a + b, 0);
  const categories = Object.entries(catConvs).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])
    .map(([k, n]) => ({ key: k, label: CAT_LABEL[k], short: CAT_SHORT[k], pct: Math.round((n / catTotal) * 100) }));
  const key = categories[0] && catTotal >= Math.max(2, cs.length * 0.1) ? categories[0].key : 'other';

  // ----- shares -----
  const share = (n, of) => (of ? n / of : 0);
  const nightShare = share(night, um), earlyShare = share(early, um), weekendShare = share(weekend, um);
  const qShare = share(questions, textMsgs), codeShare = share(code, textMsgs), hiShare = share(hinglish, textMsgs);
  const politeShare = share(please + thanks, textMsgs);
  const avgPerConv = cs.length ? (um + am) / cs.length : 0;
  const avgWords = um ? words / um : 0;

  // ----- personality + traits -----
  let [name, line, glyph] = PERS[key];
  if (peakH >= 22 || peakH <= 3 || nightShare >= 0.35) name = name.replace('The ', 'The Midnight ');
  else if ((peakH >= 5 && peakH <= 8) || earlyShare >= 0.3) name = name.replace('The ', 'The Sunrise ');
  const traitPool = [
    [nightShare >= 0.25, nightShare, 'Night owl'],
    [earlyShare >= 0.2, earlyShare, 'Early bird'],
    [textMsgs >= 10 && politeShare >= 0.08, politeShare * 2, 'Polite to robots'],
    [textMsgs >= 10 && hiShare >= 0.12, hiShare * 1.5, 'Hinglish speaker'],
    [textMsgs >= 10 && codeShare >= 0.15, codeShare * 1.5, 'Code slinger'],
    [textMsgs >= 10 && qShare >= 0.45, qShare, 'Question machine'],
    [avgPerConv >= 14, Math.min(1, avgPerConv / 30), 'Deep diver'],
    [cs.length >= 10 && avgPerConv <= 3, 0.4, 'Quick asker'],
    [weekendShare >= 0.35, weekendShare, 'Weekend warrior'],
    [streak >= 10, Math.min(1, streak / 30), 'Streak keeper'],
    [avgWords >= 60, Math.min(1, avgWords / 150), 'Essay prompter'],
  ];
  const traits = traitPool.filter((t) => t[0]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((t) => t[2]);

  const srcList = Object.entries(sources).filter(([s]) => s !== 'Claude Code').sort((a, b) => b[1] - a[1])
    .map(([s, n]) => ({ name: s === 'AI' ? 'Other AI' : s, n, pct: Math.round((n / cs.length) * 100) }));

  return {
    src, year, years, yearCounts: yc, defaultYear, est, thisYearCount, total: convs.length,
    n: cs.length, um, am, words, months, hours, wd, peakM, peakH, dayN, days: days.size, streak, busiestDay,
    longest, first, top, phrases, categories, sources: srcList,
    textMsgs, please, thanks, sorry, questions, whys, code, hinglish, deva, longestPrompt,
    avgWords, avgPerConv, nightShare, weekendShare, qShare, codeShare, hiShare,
    name, line, glyph, traits,
  };
}

// Believable demo data so people can try it without an export.
export function sample() {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const T = [
    ['Fix Django CORS error', 'why is my django api blocked by cors please help'],
    ['Flutter state management', 'flutter mein state management ke liye riverpod ya bloc kya better hai'],
    ['Write Instagram caption', 'write an instagram caption for a solar panel company, fun and short'],
    ['Pricing plan for agency', 'how should I price website packages for my agency clients'],
    ['Explain transformers simply', 'explain transformers in simple words, why does attention work?'],
    ['Next.js deploy on Vercel', 'my nextjs build fails on vercel with module not found error'],
    ['Logo ideas for client', 'give me logo ideas for a plant nursery brand'],
    ['WhatsApp API webhook', 'whatsapp cloud api webhook not receiving messages, what am I missing?'],
    ['React animation bug', 'react animation flickers on mount, const [show, setShow] = useState(false)'],
    ['Cold email to client', 'write a cold email to a waterproofing company about a new website, thanks'],
    ['SEO audit checklist', 'seo audit checklist for a small business website'],
    ['Python script for CSV', 'python script to merge two csv files by email column'],
    ['Goa trip plan', 'plan a 3 day goa trip on a budget bhai'],
    ['Gym workout split', 'best 4 day gym workout split for beginners'],
    ['Landing page design', 'landing page design ideas with gradients like spotify wrapped'],
  ];
  const out = [], wM = [3, 4, 5, 6, 5, 7, 8, 9, 7, 10, 12, 6], tot = wM.reduce((a, b) => a + b);
  const yr = new Date().getFullYear();
  for (let i = 0; i < 1400; i++) {
    let m = 0, x = r() * tot; while (x > wM[m]) { x -= wM[m]; m++; }
    const h = r() < 0.45 ? (22 + Math.floor(r() * 4)) % 24 : 10 + Math.floor(r() * 12);
    const d = new Date(yr, m, 1 + Math.floor(r() * 28), h, Math.floor(r() * 60));
    const [title, prompt] = T[Math.floor(r() * T.length)];
    const n = 2 + Math.floor(r() * r() * 30), msgs = [];
    for (let k = 0; k < n; k++) {
      const t = d.getTime() + k * 60000;
      if (k % 2 === 0) { const p = k ? (r() < 0.3 ? 'please make it shorter, thanks' : 'ok now ' + prompt.split(' ').slice(2).join(' ')) : prompt; msgs.push({ u: true, t, w: p.split(' ').length, x: p }); }
      else msgs.push({ u: false, t, w: 40 + Math.floor(r() * 200) });
    }
    out.push({ title, t: d.getTime(), msgs, src: 'Sample' });
  }
  return { convs: out, src: 'Sample' };
}

export { MON };
