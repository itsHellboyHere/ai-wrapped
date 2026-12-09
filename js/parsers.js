// parsers.js — reads chat exports from any AI app into one common shape:
//   { title, t (ms), src, msgs: [{ u: isUser, t, w: wordCount }] }
//
// Known formats get exact handling:
//   ChatGPT  conversations.json        (mapping tree)
//   DeepSeek conversations.json        (mapping tree with fragments)
//   Claude   conversations.json        (chat_messages), incl. the newer split export
//   Grok     prod-grok-backend.json    (conversation + responses)
//   Gemini   Google Takeout MyActivity.json ("Prompted …" activity items)
// Anything else is read by a general reader that looks for lists of messages
// with a role (user/assistant…) and text (Mistral, Perplexity, Copilot, Meta AI, custom tools…).
self.W = self.W || {};
(function (W) {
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
  const titleOf = (c, msgs) => c.title || c.name || c.subject || c.summary || c.topic || msgs.firstText || 'Untitled';
  const MSG_KEYS = ['messages','chat_messages','turns','history','chat','dialog','dialogue','exchanges','responses','entries','items','thread','conversation'];

  function messagesFrom(arr, fallbackT) {
    const msgs = [];
    for (let x of arr) {
      x = unwrap(x); if (!isMsg(x)) continue;
      const r = roleOf(x), body = bodyOf(x);
      msgs.push({ u: r === 'u', t: getT(x) || fallbackT, w: words(body) });
      if (r === 'u' && !msgs.firstText && body.trim()) msgs.firstText = body.trim().slice(0, 80);
    }
    return msgs;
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
    return { title: c.title || 'Untitled', t: getT(c) || (msgs[0] && msgs[0].t) || 0, src: deep ? 'DeepSeek' : 'ChatGPT', msgs };
  }
  function fromClaude(c) {
    const t = getT(c);
    const msgs = c.chat_messages.map(m => ({ u: m.sender === 'human', t: getT(m) || t, w: words(bodyOf(m)) }));
    return { title: c.name || 'Untitled', t, src: 'Claude', msgs };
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
    const t0 = getT(c), msgs = messagesFrom(arr, t0);
    if (!msgs.length) return null;
    return { title: String(titleOf(c, msgs)), t: t0 || msgs[0].t || 0, src: src || 'AI', msgs };
  }
  function oneConv(c, src) {
    if (!c || typeof c !== 'object') return null;
    if (c.mapping) return fromMapping(c);
    if (Array.isArray(c.chat_messages)) return fromClaude(c);
    if (c.conversation && Array.isArray(c.responses)) return fromGrok(c);
    return fromGeneric(c, src);
  }

  // Gemini (Google Takeout → My Activity → Gemini Apps, JSON format)
  const isGemini = a => Array.isArray(a) && a.length && a.slice(0, 5).some(x => x && typeof x.title === 'string' && x.time && (/gemini|bard/i.test(x.header || '') || /^Prompted/i.test(x.title)));
  function fromGemini(a) {
    const prompts = a.filter(x => x && typeof x.title === 'string' && /^Prompted/i.test(x.title))
      .map(x => ({ t: ts(x.time), q: x.title.replace(/^Prompted\s*/i, '').trim() })).filter(x => x.t).sort((p, q) => p.t - q.t);
    const out = []; let cur = null;
    for (const p of prompts) { // prompts less than 30 min apart = one chat
      if (!cur || p.t - cur.last > 30 * 60e3) { cur = { title: p.q.slice(0, 80) || 'Untitled', t: p.t, src: 'Gemini', msgs: [], last: p.t }; out.push(cur); }
      cur.msgs.push({ u: true, t: p.t, w: words(p.q) }, { u: false, t: p.t, w: 0 });
      cur.last = p.t;
    }
    return out;
  }

  // ---------- entry point: any parsed JSON → list of conversations ----------
  W.extract = function extract(j, depth) {
    depth = depth || 0; if (depth > 4 || !j || typeof j !== 'object') return [];
    if (Array.isArray(j.data_files)) {
      const e = new Error('This is the export\'s download list, not your chats. Download the conversations zip from your export email (for Claude: conversations-000.zip) and drop that here.');
      e.manifest = true; throw e;
    }
    if (Array.isArray(j)) {
      if (isGemini(j)) return fromGemini(j);
      if (looksLikeMsgArray(j)) { const c = fromGeneric({ messages: j }); return c ? [c] : []; } // a single chat as a bare message list
      const out = [];
      for (const c of j) { const r = oneConv(c); if (r) out.push(r); else if (c && typeof c === 'object') out.push(...extract(c, depth + 1)); }
      return out;
    }
    const single = oneConv(j); if (single) return [single];
    // wrapper objects: {conversations:[…]}, {data:{chats:[…]}}, etc.
    const out = [];
    for (const v of Object.values(j)) if (v && typeof v === 'object') out.push(...extract(v, depth + 1));
    return out;
  };

  W.parse = function (convs) {
    const out = convs.filter(c => c && c.t > 9e11 && c.msgs && c.msgs.length);
    if (!out.length) throw new Error('No chats found in this file. Try the export file that holds your conversations.');
    const srcs = [...new Set(out.map(c => c.src))];
    const src = srcs.length === 1 ? (srcs[0] === 'AI' ? 'Your AI' : srcs[0]) : srcs.filter(s => s !== 'AI').join(' + ') || 'Your AI';
    return { convs: out, src };
  };
})(self.W);
