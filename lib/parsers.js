// parsers.js — reads chat exports from any AI app into one common shape:
//   { title, t (ms), src, msgs: [{ u: isUser, t, w: wordCount }] }
//
// Known formats get exact handling:
//   ChatGPT  conversations.json        (mapping tree)
//   DeepSeek conversations.json        (mapping tree with fragments)
//   Claude   conversations.json        (chat_messages), incl. the newer split export
//   Grok     prod-grok-backend.json    (conversation + responses)
//   Gemini   Google Takeout MyActivity.json ("Prompted …" activity items)
// Anything else goes through a general reader that looks for lists of messages
// with a role (user/assistant…) and text (Mistral, Perplexity, Copilot, Meta AI, custom tools…).

// ---------- helpers ----------
const ts = v => {
  if (v == null) return 0;
  if (typeof v === 'object') return v.$date != null ? ts(v.$date) : v.$numberLong != null ? ts(+v.$numberLong) : 0;
  if (typeof v === 'number') return v < 1e11 ? v * 1000 : v < 1e14 ? v : v / 1000; // seconds / ms / µs
  if (typeof v === 'string') { if (/^\d+(\.\d+)?$/.test(v)) return ts(+v); const d = Date.parse(v); return isNaN(d) ? 0 : d; }
  return 0;
};
const TK = ['create_time','created_at','createdAt','created','timestamp','time','inserted_at','insertedAt','date','datetime','sent_at','update_time','updated_at','updatedAt'];
const getT = o => { if (!o || typeof o !== 'object') return 0; for (const k of TK) if (o[k] != null) { const t = ts(o[k]); if (t > 9e11) return t; } return 0; };
const text = v => typeof v === 'string' ? v
  : Array.isArray(v) ? v.map(text).join(' ')
  : v && typeof v === 'object' ? (v.text != null ? text(v.text) : v.parts != null ? text(v.parts) : v.content != null ? text(v.content) : v.message != null && typeof v.message !== 'object' ? text(v.message) : '')
  : '';
const words = s => (s.match(/\S+/g) || []).length;
// A readable title, or '' if the text looks like JSON/code/tool output
const cleanTitle = (v) => {
  const s = String(v || '').replace(/\s+/g, ' ').trim();
  if (!s || /^[\[{<]/.test(s) || /"[\w-]+"\s*:/.test(s) || /^(tool_|function_)/i.test(s)) return '';
  return s.slice(0, 80);
};
const roleOf = m => {
  let r = m.role ?? m.sender ?? (m.author && (m.author.role ?? m.author)) ?? m.from ?? m.speaker ?? m.type ?? m.participant ?? '';
  if (typeof r === 'object') r = r.role || r.name || '';
  r = String(r).toLowerCase();
  if (/^(user|human|me|you|request|prompt|customer|question|client)$/.test(r)) return 'u';
  if (/^(system|tool|function|developer)$/.test(r)) return null;
  if (/assistant|^ai$|bot|model|response|answer|gpt|claude|gemini|grok|copilot|mistral|llm|agent/.test(r)) return 'a';
  return null;
};
const bodyOf = m => text(m.text ?? m.content ?? m.message ?? m.parts ?? m.body ?? m.query ?? m.answer ?? '');
const isMsg = m => m && typeof m === 'object' && !Array.isArray(m) && roleOf(m) !== null;
const unwrap = x => x && typeof x === 'object' && !isMsg(x) ? (isMsg(x.response) ? x.response : isMsg(x.message) ? x.message : isMsg(x.node) ? x.node : x) : x;
const titleOf = (c, msgs) => cleanTitle(c.title || c.name || c.subject || c.topic) || msgs.firstText || 'Untitled chat';
const MSG_KEYS = ['messages','chat_messages','turns','history','chat','dialog','dialogue','exchanges','responses','entries','items','thread','conversation'];

function messagesFrom(arr, fallbackT) {
  const msgs = [];
  for (let x of arr) {
    x = unwrap(x); if (!isMsg(x)) continue;
    // tool calls / tool results (e.g. Claude Code) aren't the person or the AI talking
    const blocks = Array.isArray(x.content) ? x.content : null;
    if (blocks && blocks.length && blocks.every((b) => b && typeof b === 'object' && b.type && b.type !== 'text')) continue;
    const r = roleOf(x), body = bodyOf(x);
    msgs.push({ u: r === 'u', t: getT(x) || fallbackT, w: words(body) });
    if (r === 'u' && !msgs.firstText && cleanTitle(body)) msgs.firstText = cleanTitle(body);
  }
  return msgs;
}
const GROUP_KEYS = ['session_id', 'sessionId', 'conversation_id', 'conversationId', 'chat_id', 'chatId', 'thread_id', 'threadId'];
// A flat list of messages from many chats: split it by its session/conversation id
function fromMessageList(arr, src) {
  const key = GROUP_KEYS.find((k) => arr.slice(0, 20).filter((x) => x && x[k] != null).length >= Math.min(3, arr.length));
  if (!key) { const c = fromGeneric({ messages: arr }, src); return c ? [c] : []; }
  const groups = new Map();
  for (const x of arr) { const id = x && x[key]; if (id == null) continue; if (!groups.has(id)) groups.set(id, []); groups.get(id).push(x); }
  const out = [];
  for (const g of groups.values()) { const c = fromGeneric({ messages: g }, src); if (c) out.push(c); }
  return out;
}
const looksLikeMsgArray = a => Array.isArray(a) && a.length > 0 && a.slice(0, 5).some(x => isMsg(unwrap(x)));

// ---------- known formats ----------
function fromMapping(c) { // ChatGPT + DeepSeek
  const msgs = []; let deep = false;
  for (const n of Object.values(c.mapping || {})) {
    const m = n && n.message; if (!m) continue;
    if (Array.isArray(m.fragments)) { // DeepSeek
      deep = true;
      for (const f of m.fragments) {
        const ty = String(f.type || '').toUpperCase();
        if (ty !== 'REQUEST' && ty !== 'RESPONSE') continue;
        msgs.push({ u: ty === 'REQUEST', t: getT(m) || getT(c), w: words(text(f.content)) });
      }
      continue;
    }
    const r = m.author && m.author.role; if (r !== 'user' && r !== 'assistant') continue;
    const body = text(m.content); if (!body.trim()) continue;
    msgs.push({ u: r === 'user', t: getT(m) || getT(c), w: words(body) });
  }
  return { title: cleanTitle(c.title) || msgs.firstText || 'Untitled chat', t: getT(c) || (msgs[0] && msgs[0].t) || 0, src: deep ? 'DeepSeek' : 'ChatGPT', msgs };
}
function fromClaude(c) {
  const t = getT(c);
  const msgs = c.chat_messages.map(m => ({ u: m.sender === 'human', t: getT(m) || t, w: words(bodyOf(m)) }));
  const firstHuman = c.chat_messages.find((m) => m.sender === 'human' && cleanTitle(bodyOf(m)));
  return { title: cleanTitle(c.name) || (firstHuman && cleanTitle(bodyOf(firstHuman))) || 'Untitled chat', t, src: 'Claude', msgs };
}
function fromGrok(c) {
  const cv = c.conversation || {}, t = getT(cv);
  const msgs = messagesFrom(c.responses || [], t);
  return { title: cv.title || msgs.firstText || 'Untitled', t: t || (msgs[0] && msgs[0].t) || 0, src: 'Grok', msgs };
}
function fromGeneric(c, src) {
  let arr = null;
  for (const k of MSG_KEYS) if (looksLikeMsgArray(c[k])) { arr = c[k]; break; }
  if (!arr) for (const v of Object.values(c)) if (looksLikeMsgArray(v)) { arr = v; break; }
  if (!arr) return null;
  if (arr !== c.messages && GROUP_KEYS.some((k) => new Set(arr.map((x) => x && x[k]).filter((v) => v != null)).size > 1)) return fromMessageList(arr, src);
  const t0 = getT(c), msgs = messagesFrom(arr, t0);
  if (!msgs.length) return null;
  return { title: String(titleOf(c, msgs)), t: t0 || msgs[0].t || 0, src: src || 'AI', msgs };
}
// Gemini in Workspace (Google Takeout → "Gemini in Workspace/Conversation History/conversation_*.txt"):
// { conversation_turns: [{ user_turn: { prompt } }, { system_turn: { text: [{ data }] } }], creation_time, title }
function fromGeminiWorkspace(c) {
  const t0 = ts(c.creation_time) || getT(c);
  const msgs = [];
  for (const turn of c.conversation_turns) {
    if (turn && turn.user_turn) {
      msgs.push({ u: true, t: ts(turn.user_turn.turn_last_modified) || t0, w: words(text(turn.user_turn.prompt || '')) });
    } else if (turn && turn.system_turn) {
      msgs.push({ u: false, t: ts(turn.system_turn.turn_last_modified) || t0, w: words(text(turn.system_turn.text || '')) });
    }
  }
  const first = c.conversation_turns.find((x) => x && x.user_turn);
  const title = c.title || (first && String(first.user_turn.prompt || '').slice(0, 80)) || 'Untitled';
  return { title, t: t0 || (msgs[0] && msgs[0].t) || 0, src: 'Gemini', msgs };
}

function oneConv(c, src) {
  if (!c || typeof c !== 'object') return null;
  if (c.mapping) return fromMapping(c);
  if (Array.isArray(c.chat_messages)) return fromClaude(c);
  if (c.conversation && Array.isArray(c.responses)) return fromGrok(c);
  if (Array.isArray(c.conversation_turns)) return fromGeminiWorkspace(c);
  return fromGeneric(c, src);
}

// Gemini (Google Takeout → My Activity → Gemini Apps, JSON format)
const isGemini = a => Array.isArray(a) && a.length && a.slice(0, 5).some(x => x && typeof x.title === 'string' && x.time && (/gemini|bard/i.test(x.header || '') || /^Prompted/i.test(x.title)));
// Groups Gemini prompts into chats: prompts less than 30 min apart = one chat
function groupPrompts(prompts) {
  prompts = prompts.filter(x => x.t).sort((p, q) => p.t - q.t);
  const out = []; let cur = null;
  for (const p of prompts) {
    if (!cur || p.t - cur.last > 30 * 60e3) { cur = { title: p.q.slice(0, 80) || 'Untitled', t: p.t, src: 'Gemini', msgs: [], last: p.t }; out.push(cur); }
    cur.msgs.push({ u: true, t: p.t, w: words(p.q) }, { u: false, t: p.t, w: 0 });
    cur.last = p.t;
  }
  return out;
}

function fromGemini(a) {
  return groupPrompts(a.filter(x => x && typeof x.title === 'string' && /^Prompted/i.test(x.title))
    .map(x => ({ t: ts(x.time), q: x.title.replace(/^Prompted\s*/i, '').trim() })));
}

// Gemini (Google Takeout, HTML format — Takeout's default). Each activity cell looks like:
//   <div class="content-cell ...">Prompted&nbsp;your question<br>9 Dec 2026, 22:00:41 IST<br>…</div>
const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
const decode = s => s.replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// Reads English Takeout dates: "9 Dec 2026, 22:00:41 IST", "Dec 9, 2026, 10:00:41 PM IST", "9 Dec 2026, 10:00:41 pm"
function takeoutDate(line) {
  const l = line.replace(/[\u00a0\u202f]/g, ' ');
  let m = l.match(/(\d{1,2})\s+([A-Za-z]{3,9})\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp]\.?[Mm]\.?)?/);
  let d, mo, y;
  if (m) { d = +m[1]; mo = m[2]; y = +m[3]; }
  else {
    m = l.match(/([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp]\.?[Mm]\.?)?/);
    if (!m) return 0;
    mo = m[1]; d = +m[2]; y = +m[3];
  }
  const month = MONTHS[mo.slice(0, 3).toLowerCase()];
  if (month == null) return 0;
  let h = +m[4];
  const ap = (m[7] || '').toLowerCase();
  if (ap.startsWith('p') && h < 12) h += 12;
  if (ap.startsWith('a') && h === 12) h = 0;
  return new Date(y, month, d, h, +m[5], +(m[6] || 0)).getTime();
}

export function extractGeminiHtml(html) {
  const prompts = [];
  for (const cell of html.split(/class="[^"]*content-cell/).slice(1)) {
    const lines = decode(cell.slice(0, 6000).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/^[^>]*>/, ''))
      .split('\n').map(x => x.trim()).filter(Boolean);
    const i = lines.findIndex(x => /^Prompted\b/i.test(x));
    if (i < 0) continue;
    let t = 0;
    for (let k = i + 1; k < Math.min(lines.length, i + 8) && !t; k++) t = takeoutDate(lines[k]);
    if (t) prompts.push({ t, q: lines[i].replace(/^Prompted\s*/i, '').trim() });
  }
  return groupPrompts(prompts);
}

// ---------- entry point: any parsed JSON → list of conversations ----------
export function extract(j, depth, src) {
  depth = depth || 0; if (depth > 4 || !j || typeof j !== 'object') return [];
  if (Array.isArray(j.data_files)) {
    const e = new Error('This is the export\'s download list, not your chats. Download the conversations zip from your export email (for Claude: conversations-000.zip) and drop that here.');
    e.manifest = true; throw e;
  }
  const many = (r) => (r == null ? [] : Array.isArray(r) ? r : [r]);
  if (Array.isArray(j)) {
    if (isGemini(j)) return fromGemini(j);
    if (looksLikeMsgArray(j)) return fromMessageList(j, src); // bare message list (one chat, or many split by session id)
    const out = [];
    for (const c of j) {
      const r = many(oneConv(c, src));
      if (r.length) out.push(...r); else if (c && typeof c === 'object') out.push(...extract(c, depth + 1, src));
    }
    return out;
  }
  const label = j.claude_code_cloud ? 'Claude Code' : src;
  const single = many(oneConv(j, label)); if (single.length) return single;
  // wrapper objects: {conversations:[…]}, {data:{chats:[…]}}, {claude_code_cloud:[…]}, etc.
  const out = [];
  for (const v of Object.values(j)) if (v && typeof v === 'object') out.push(...extract(v, depth + 1, label));
  return out;
}

export function parse(convs) {
  const out = convs.filter(c => c && c.t > 9e11 && c.msgs && c.msgs.length);
  for (const c of out) c.title = cleanTitle(c.title) || 'Untitled chat';
  if (!out.length) throw new Error('No chats found in this file. Try the export file that holds your conversations.');
  // Claude Code cloud data alone (agents, routines, tool calls) isn't your chat history
  if (out.every((c) => c.src === 'Claude Code')) {
    throw new Error('This is your Claude Code data (sessions, agents, routines), not your Claude chats. Drop conversations.json, or the conversations-000.zip from your Claude export.');
  }
  const srcs = [...new Set(out.map(c => c.src))];
  const src = srcs.length === 1 ? (srcs[0] === 'AI' ? 'Your AI' : srcs[0]) : srcs.filter(s => s !== 'AI').join(' + ') || 'Your AI';
  return { convs: out, src };
}
