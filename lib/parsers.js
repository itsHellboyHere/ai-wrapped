// parsers.js — reads chat exports from any AI app into one common shape:
//   { id?, title, t (ms), src, est?, msgs: [{ u: isUser, t, w: wordCount, x?: userText }] }
// x (the user's own prompt text, max 1,500 chars) is kept only in the browser, to work out
// topics, manners, questions, code and language. Nothing is uploaded.
//
// Exact handling:
//   ChatGPT   conversations.json              (mapping tree)
//   DeepSeek  conversations.json (old)        (mapping tree with fragments)
//   DeepSeek  chat_sessions/<id>.json (new)   (messages[] with fragments) + chat_session_index.json
//   Claude    conversations.json              (chat_messages), incl. the split conversations-000 export
//   Grok      prod-grok-backend.json          (conversation + responses)
//   Gemini    Takeout My Activity (HTML/JSON) ("Prompted …" items)
//   Gemini in Workspace  conversation_*.txt   (conversation_turns)
//   Muse      Conversation with Muse AI_*.txt  ([timestamp] Speaker: text transcript), any similar transcript
// Anything else: a general reader that finds lists of messages with a role and text
// (Mistral, Perplexity, Copilot, Meta AI, custom tools…), split by session id when needed.

// ---------- helpers ----------
const ts = (v) => {
  if (v == null) return 0;
  if (typeof v === 'object') return v.$date != null ? ts(v.$date) : v.$numberLong != null ? ts(+v.$numberLong) : 0;
  if (typeof v === 'number') return v < 1e11 ? v * 1000 : v < 1e14 ? v : v / 1000; // seconds / ms / µs
  if (typeof v === 'string') { if (/^\d+(\.\d+)?$/.test(v)) return ts(+v); const d = Date.parse(v); return isNaN(d) ? 0 : d; }
  return 0;
};
const TK = ['create_time', 'created_at', 'createdAt', 'created', 'creation_time', 'timestamp', 'time', 'inserted_at', 'insertedAt', 'date', 'datetime', 'sent_at', 'update_time', 'updated_at', 'updatedAt'];
const getT = (o) => { if (!o || typeof o !== 'object') return 0; for (const k of TK) if (o[k] != null) { const t = ts(o[k]); if (t > 9e11) return t; } return 0; };

// Text from strings, arrays and common block shapes ({text}, {parts}, {content}, {data}, DeepSeek fragments)
const text = (v) => typeof v === 'string' ? v
  : Array.isArray(v) ? v.map(text).join(' ')
  : v && typeof v === 'object'
    ? (v.text != null ? text(v.text) : v.parts != null ? text(v.parts) : v.content != null ? text(v.content)
      : v.data != null && typeof v.data === 'string' ? v.data : v.message != null && typeof v.message !== 'object' ? text(v.message) : '')
    : '';
const words = (s) => (s.match(/\S+/g) || []).length;
const keep = (s) => (s.length > 1500 ? s.slice(0, 1500) : s);

// A readable title, or '' if the text looks like JSON/code/tool output
export const cleanTitle = (v) => {
  const s = String(v || '').replace(/\s+/g, ' ').trim();
  if (!s || /^[\[{<]/.test(s) || /"[\w-]+"\s*:/.test(s) || /^(tool_|function_)/i.test(s) || /^untitled$/i.test(s)) return '';
  return s.slice(0, 80);
};

const roleOf = (m) => {
  let r = m.role ?? m.sender ?? (m.author && (m.author.role ?? m.author)) ?? m.from ?? m.speaker ?? m.type ?? m.participant ?? '';
  if (typeof r === 'object') r = r.role || r.name || '';
  r = String(r).toLowerCase();
  if (/^(user|human|me|you|request|prompt|customer|question|client)$/.test(r)) return 'u';
  if (/^(system|tool|function|developer)$/.test(r)) return null;
  if (/assistant|^ai$|bot|model|response|answer|gpt|claude|gemini|grok|copilot|mistral|llm|agent/.test(r)) return 'a';
  return null;
};

// DeepSeek fragments: only what was asked (REQUEST) and answered (RESPONSE); skip THINK, tools, files
const fragText = (frags) => frags.filter((f) => /^(REQUEST|RESPONSE)$/i.test(String(f && f.type))).map((f) => text(f.content)).join(' ');
const bodyOf = (m) => Array.isArray(m.fragments) ? fragText(m.fragments)
  : text(m.text ?? m.content ?? m.message ?? m.parts ?? m.body ?? m.query ?? m.answer ?? '');
const isMsg = (m) => m && typeof m === 'object' && !Array.isArray(m) && roleOf(m) !== null;
const unwrap = (x) => x && typeof x === 'object' && !isMsg(x) ? (isMsg(x.response) ? x.response : isMsg(x.message) ? x.message : isMsg(x.node) ? x.node : x) : x;
const MSG_KEYS = ['messages', 'chat_messages', 'turns', 'history', 'chat', 'dialog', 'dialogue', 'exchanges', 'responses', 'entries', 'items', 'thread', 'conversation'];
const idOf = (c) => c && (c.id ?? c.uuid ?? c.conversation_id ?? c.chat_id ?? c.session_id ?? null);

// One message object for our shape
const msg = (u, t, body) => (u ? { u: true, t, w: words(body), x: keep(body) } : { u: false, t, w: words(body) });

function messagesFrom(arr, fallbackT) {
  const msgs = [];
  for (let x of arr) {
    x = unwrap(x); if (!isMsg(x)) continue;
    // tool calls / tool results (e.g. Claude Code) aren't the person or the AI talking
    const blocks = Array.isArray(x.content) ? x.content : null;
    if (blocks && blocks.length && blocks.every((b) => b && typeof b === 'object' && b.type && b.type !== 'text')) continue;
    const r = roleOf(x), body = bodyOf(x);
    msgs.push(msg(r === 'u', getT(x) || fallbackT, body));
  }
  return msgs;
}
const firstPrompt = (msgs) => { for (const m of msgs) if (m.u && cleanTitle(m.x)) return cleanTitle(m.x); return ''; };
const titleFor = (raw, msgs) => cleanTitle(raw) || firstPrompt(msgs) || 'Untitled chat';

const GROUP_KEYS = ['session_id', 'sessionId', 'conversation_id', 'conversationId', 'chat_id', 'chatId', 'thread_id', 'threadId'];
// A flat list of messages from many chats: split it by its session/conversation id
function fromMessageList(arr, src) {
  const key = GROUP_KEYS.find((k) => arr.slice(0, 20).filter((x) => x && x[k] != null).length >= Math.min(3, arr.length));
  if (!key) { const c = fromGeneric({ messages: arr }, src); return c ? [c] : []; }
  const groups = new Map();
  for (const x of arr) { const id = x && x[key]; if (id == null) continue; if (!groups.has(id)) groups.set(id, []); groups.get(id).push(x); }
  const out = [];
  for (const [id, g] of groups) { const c = fromGeneric({ id, messages: g }, src); if (c) out.push(c); }
  return out;
}
const looksLikeMsgArray = (a) => Array.isArray(a) && a.length > 0 && a.slice(0, 5).some((x) => isMsg(unwrap(x)));

// ---------- known formats ----------
function fromMapping(c) { // ChatGPT + old DeepSeek
  const nodes = Object.values(c.mapping || {}).filter((n) => n && n.message);
  const msgs = []; let deep = false;
  for (const n of nodes) {
    const m = n.message;
    if (Array.isArray(m.fragments)) { // DeepSeek
      deep = true;
      for (const f of m.fragments) {
        const ty = String(f.type || '').toUpperCase();
        if (ty !== 'REQUEST' && ty !== 'RESPONSE') continue;
        msgs.push(msg(ty === 'REQUEST', getT(m) || getT(c), text(f.content)));
      }
      continue;
    }
    const r = m.author && m.author.role; if (r !== 'user' && r !== 'assistant') continue;
    const body = text(m.content); if (!body.trim()) continue;
    msgs.push(msg(r === 'user', getT(m) || getT(c), body));
  }
  msgs.sort((a, b) => a.t - b.t);
  return { id: idOf(c), title: titleFor(c.title, msgs), t: getT(c) || (msgs[0] && msgs[0].t) || 0, src: deep ? 'DeepSeek' : 'ChatGPT', msgs };
}
function fromClaude(c) {
  const t = getT(c);
  const msgs = c.chat_messages.map((m) => msg(m.sender === 'human', getT(m) || t, bodyOf(m)));
  return { id: idOf(c), title: titleFor(c.name, msgs), t, src: 'Claude', msgs };
}
function fromGrok(c) {
  const cv = c.conversation || {}, t = getT(cv);
  const msgs = messagesFrom(c.responses || [], t);
  return { id: idOf(cv), title: titleFor(cv.title, msgs), t: t || (msgs[0] && msgs[0].t) || 0, src: 'Grok', msgs };
}
function fromGeneric(c, src) {
  let arr = null;
  for (const k of MSG_KEYS) if (looksLikeMsgArray(c[k])) { arr = c[k]; break; }
  if (!arr) for (const v of Object.values(c)) if (looksLikeMsgArray(v)) { arr = v; break; }
  if (!arr) return null;
  if (arr !== c.messages && GROUP_KEYS.some((k) => new Set(arr.map((x) => x && x[k]).filter((v) => v != null)).size > 1)) return fromMessageList(arr, src);
  const t0 = getT(c), msgs = messagesFrom(arr, t0);
  if (!msgs.length) return null;
  // New DeepSeek export: chat_sessions/<id>.json with fragments
  const deep = arr.some((x) => x && Array.isArray(x.fragments));
  return { id: idOf(c), title: titleFor(c.title || c.name || c.subject || c.topic, msgs), t: t0 || msgs[0].t || 0, src: deep ? 'DeepSeek' : (src || 'AI'), msgs };
}
// Gemini in Workspace: { conversation_turns: [{ user_turn: { prompt } }, { system_turn: { text: [{ data }] } }], creation_time, title }
function fromGeminiWorkspace(c) {
  const t0 = ts(c.creation_time) || getT(c);
  const msgs = [];
  for (const turn of c.conversation_turns) {
    if (turn && turn.user_turn) msgs.push(msg(true, ts(turn.user_turn.turn_last_modified) || t0, text(turn.user_turn.prompt || '')));
    else if (turn && turn.system_turn) msgs.push(msg(false, ts(turn.system_turn.turn_last_modified) || t0, text(turn.system_turn.text || '')));
  }
  return { id: idOf(c), title: titleFor(c.title, msgs), t: t0 || (msgs[0] && msgs[0].t) || 0, src: 'Gemini', msgs };
}

function oneConv(c, src) {
  if (!c || typeof c !== 'object') return null;
  if (c.mapping) return fromMapping(c);
  if (Array.isArray(c.chat_messages)) return fromClaude(c);
  if (c.conversation && Array.isArray(c.responses)) return fromGrok(c);
  if (Array.isArray(c.conversation_turns)) return fromGeminiWorkspace(c);
  return fromGeneric(c, src);
}

// DeepSeek's chat_session_index.json: one row per chat with message_count, no messages.
// Used only when the chat files themselves weren't dropped (dropped files win, by id).
const isSessionIndex = (a) => Array.isArray(a) && a.length && a.slice(0, 5).every((x) => x && x.id && x.message_count != null && !x.messages);
function fromSessionIndex(a) {
  return a.map((x) => {
    const t = getT(x), n = Math.max(1, +x.message_count || 1), msgs = [];
    for (let i = 0; i < n; i++) msgs.push({ u: i % 2 === 0, t, w: 0 });
    return { id: x.id, title: cleanTitle(x.title) || 'Untitled chat', t, src: 'DeepSeek', est: true, msgs };
  }).filter((c) => c.t);
}

// Gemini (Google Takeout → My Activity → Gemini Apps, JSON format)
const isGemini = (a) => Array.isArray(a) && a.length && a.slice(0, 5).some((x) => x && typeof x.title === 'string' && x.time && (/gemini|bard/i.test(x.header || '') || /^Prompted/i.test(x.title)));
// Prompts less than 30 min apart = one chat
function groupPrompts(prompts) {
  prompts = prompts.filter((x) => x.t).sort((p, q) => p.t - q.t);
  const out = []; let cur = null;
  for (const p of prompts) {
    if (!cur || p.t - cur.last > 30 * 60e3) { cur = { title: cleanTitle(p.q) || 'Untitled chat', t: p.t, src: 'Gemini', msgs: [], last: p.t }; out.push(cur); }
    cur.msgs.push(msg(true, p.t, p.q), { u: false, t: p.t, w: 0 });
    cur.last = p.t;
  }
  return out;
}
function fromGemini(a) {
  return groupPrompts(a.filter((x) => x && typeof x.title === 'string' && /^Prompted/i.test(x.title))
    .map((x) => ({ t: ts(x.time), q: x.title.replace(/^Prompted\s*/i, '').trim() })));
}

// Gemini (Google Takeout, HTML format — Takeout's default). Each activity cell looks like:
//   <div class="content-cell ...">Prompted&nbsp;your question<br>9 Dec 2026, 22:00:41 IST<br>…</div>
const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
const decode = (s) => s.replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
// English Takeout dates: "9 Dec 2026, 22:00:41 IST", "Dec 9, 2026, 10:00:41 PM IST", "9 Dec 2026, 10:00:41 pm"
function takeoutDate(line) {
  const l = line.replace(/[  ]/g, ' ');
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
      .split('\n').map((x) => x.trim()).filter(Boolean);
    const i = lines.findIndex((x) => /^Prompted\b/i.test(x));
    if (i < 0) continue;
    let t = 0;
    for (let k = i + 1; k < Math.min(lines.length, i + 8) && !t; k++) t = takeoutDate(lines[k]);
    if (t) prompts.push({ t, q: lines[i].replace(/^Prompted\s*/i, '').trim() });
  }
  return groupPrompts(prompts);
}

// Plain-text chat transcripts, one line per message:
//   [2026-10-31 02:48:10] You: hello
//   [2026-10-31 02:48:20] Muse AI: Hi! …   (continues on the next lines until the next [timestamp])
// Muse (Meta) exports its chats like this as "Conversation with Muse AI_<date>.txt", in UTC.
// The whole history is one long thread, so it's split into chats at gaps of 30+ minutes,
// and stretches where only the AI spoke (daily tips, reminders) don't count as your chats.
const LINE = /^\[(\d{4}-\d{2}-\d{2})[ T](\d{1,2}:\d{2}(?::\d{2})?)\]\s*([^:\n]{1,40}):\s?(.*)$/;
const USERISH = /^(you|me|user|human|i)$/i;
export function looksLikeTranscript(txt) {
  let hits = 0;
  for (const l of txt.slice(0, 20000).split('\n')) if (LINE.test(l) && ++hits >= 3) return true;
  return false;
}
export function extractTranscript(txt, filename = '') {
  const head = txt.slice(0, 300);
  const app = (head.match(/Conversation with\s+([^\n_]+?)(?:\s+AI)?\s*(?:\n|$)/i) || [])[1] || (filename.match(/Conversation with\s+([^_/]+?)(?:\s+AI)?_/i) || [])[1] || '';
  const src = /muse/i.test(app + filename) ? 'Muse' : app.trim() || 'AI';
  const msgs = [];
  let cur = null;
  for (const raw of txt.split('\n')) {
    const m = raw.match(LINE);
    if (m) {
      const t = Date.parse(`${m[1]}T${m[2].length === 5 ? m[2] + ':00' : m[2]}Z`);
      cur = { u: USERISH.test(m[3].trim()), t, body: m[4] };
      msgs.push(cur);
    } else if (cur) cur.body += '\n' + raw;
  }
  const out = []; let conv = null, last = 0;
  for (const m of msgs) {
    if (!m.t) continue;
    const body = m.body.replace(/\[\[[a-z_]+:[^\]]*\]\]/gi, '').trim();
    if (!conv || m.t - last > 30 * 60e3) { conv = { t: m.t, src, msgs: [] }; out.push(conv); }
    conv.msgs.push(msg(m.u, m.t, body));
    last = m.t;
  }
  return out.filter((c) => c.msgs.some((x) => x.u)).map((c) => ({ ...c, title: firstPrompt(c.msgs) || 'Untitled chat' }));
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
    if (isSessionIndex(j)) return fromSessionIndex(j);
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

const NAMES = { AI: 'Your AI' };
export function parse(convs) {
  let out = convs.filter((c) => c && c.t > 9e11 && c.msgs && c.msgs.length);
  // Same chat from two files (e.g. DeepSeek index + chat file): keep the real one
  const real = new Set(out.filter((c) => !c.est && c.id != null).map((c) => c.src + ':' + c.id));
  out = out.filter((c) => !(c.est && real.has(c.src + ':' + c.id)));
  for (const c of out) c.title = cleanTitle(c.title) || 'Untitled chat';
  if (!out.length) throw new Error('No chats found in this file. Try the export file that holds your conversations.');
  // Claude Code cloud data alone (agents, routines, tool calls) isn't your chat history
  if (out.every((c) => c.src === 'Claude Code')) {
    throw new Error('This is your Claude Code data (sessions, agents, routines), not your Claude chats. Drop conversations.json, or the conversations-000.zip from your Claude export.');
  }
  const srcs = [...new Set(out.map((c) => c.src))];
  const named = srcs.filter((s) => s !== 'AI');
  const src = srcs.length === 1 ? (NAMES[srcs[0]] || srcs[0]) : named.join(' + ') || 'Your AI';
  return { convs: out, src };
}
