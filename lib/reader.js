// reader.js — opens dropped files (.json or .zip) and turns them into slim conversation lists.
// Runs inside the background worker (worker.js) so big exports (100+ MB) don't freeze the page,
// and on the main thread as a fallback if a browser blocks workers.
// Only timestamps, word counts and titles are kept; message text is dropped right after counting.
import JSZip from 'jszip';
import { extract, extractGeminiHtml, extractTranscript, looksLikeTranscript } from './parsers';

const size = (n) => (n >= 1048576 ? Math.round(n / 1048576) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const CHAT_NAME = /conversation|chat|my ?activity|gemini|grok|history|messages/i;
// Google Takeout's default "My Activity" format is HTML (My Activity.html / MyActivity.html)
const ACTIVITY_HTML = /my ?activity\.html?$/i;

// Files that are clearly the main chat history (ChatGPT/Claude/DeepSeek conversations.json,
// Claude's split conversations-000 export, Gemini in Workspace conversation_*.txt)
const MAIN_CHATS = /(^|\/)(conversations[^/]*\.(json|txt)|conversation_\d+\.txt|conversation with [^/]*\.txt)$/i;
const pathOf = (f) => f.webkitRelativePath || f.name;

export async function readFiles(files, say = () => {}) {
  // If the main chat files are there, ignore the rest (memories, projects, agents, …)
  const all0 = [...files];
  if (all0.some((f) => MAIN_CHATS.test(pathOf(f)))) {
    files = all0.filter((f) => MAIN_CHATS.test(pathOf(f)) || /\.zip$/i.test(f.name) || /activity/i.test(f.name));
  }
  const items = [];
  let manifest = null;
  let memoryOnly = false; // Claude export's memories/*.json: saved memory, not chats

  const take = (txt, label, quiet) => {
    if (label && !quiet) say('Working out your stats from ' + label + '…');
    let j;
    try { j = JSON.parse(txt); if (j && !Array.isArray(j) && (j.conversations_memory != null || j.project_memories != null)) memoryOnly = true; } catch {
      // not JSON: maybe a plain-text chat transcript (Muse and similar)
      if (looksLikeTranscript(txt)) for (const c of extractTranscript(txt, label || '')) items.push(c);
      return;
    }
    try {
      for (const c of extract(j)) { items.push(c); }
    } catch (e) {
      if (e.manifest) manifest = e; else throw e;
    }
  };

  const list = [...files];
  let done = 0;
  const many = list.length > 3;
  for (const f of list) {
    done++;
    if (/\.html?$/i.test(f.name)) {
      if (!/activity|gemini/i.test(f.name)) continue;
      say('Reading ' + f.name + ' (' + size(f.size) + ')…');
      for (const c of extractGeminiHtml(await f.text())) items.push(c);
      continue;
    }
    if (!/\.zip$/i.test(f.name)) {
      say(many ? `Reading ${done} of ${list.length} files…` : 'Reading ' + f.name + ' (' + size(f.size) + ')…');
      take(await f.text(), f.name, many);
      continue;
    }

    say('Opening ' + f.name + ' (' + size(f.size) + ')…');
    const z = await JSZip.loadAsync(f);
    const files = Object.values(z.files).filter((x) => !x.dir && !/(^|\/)__MACOSX\//.test(x.name));
    // .txt too: Gemini in Workspace saves each chat as JSON in conversation_*.txt
    const all = files.filter((x) => /\.(json|txt)$/i.test(x.name));
    const main = all.filter((x) => MAIN_CHATS.test(x.name));
    const conv = all.filter((x) => CHAT_NAME.test(x.name));
    const pick = main.length ? main : conv.length ? conv : all;
    // Gemini activity in HTML format (prefer files in a Gemini folder)
    const htmls = files.filter((x) => ACTIVITY_HTML.test(x.name));
    const geminiHtml = htmls.filter((x) => /gemini|bard/i.test(x.name));
    for (const x of (geminiHtml.length ? geminiHtml : htmls)) {
      say('Reading your Gemini activity…');
      for (const c of extractGeminiHtml(await x.async('string'))) items.push(c);
    }
    if (!pick.length && !htmls.length) {
      // Takeout's separate "Gemini" product only has Gems and scheduled actions, not chats
      if (files.some((x) => /(^|\/)Gemini\//i.test(x.name))) {
        throw new Error('This Takeout has the "Gemini" product (Gems and scheduled actions), not your chats. Export again in Google Takeout: tick My Activity, open "All activity data included", choose only Gemini Apps, and drop that zip here.');
      }
      const names = files.slice(0, 6).map((x) => x.name.split('/').slice(-3).join('/')).join(', ');
      throw new Error(`No chat files found inside this zip${names ? ` (it has: ${names})` : ''}. Drop the export zip that holds your conversations.`);
    }
    // one file at a time, so only one big text is in memory at once
    let k = 0;
    for (const x of pick) {
      const name = x.name.split('/').pop();
      k++;
      say(pick.length > 3 ? `Unzipping ${k} of ${pick.length} files…` : 'Unzipping ' + name + '…');
      take(await x.async('string'), name, pick.length > 3);
    }
  }

  if (!items.length) {
    if (memoryOnly) {
      throw new Error('That file is Claude\'s saved memory about you, not your chats. Pick conversations.json (or conversations-000.zip) from your Claude export instead.');
    }
    // Takeout's separate "Gemini" product (Gems, scheduled actions) has no chats
    if (files.some((f) => /(^|\/)Gemini\/|gemini_(scheduled|gems)/i.test(f.webkitRelativePath || f.name))) {
      throw new Error('This is Takeout\'s "Gemini" product (Gems and scheduled actions), not your chats. Export again in Google Takeout: tick My Activity, open "All activity data included", choose only Gemini Apps, and drop that zip here.');
    }
    const names = list.slice(0, 3).map((f) => f.name).join(', ') + (list.length > 3 ? ` and ${list.length - 3} more` : '');
    throw manifest || new Error(`No chat messages in ${names || 'that file'}. Drop conversations.json, or the export zip that has your conversations in it.`);
  }
  return items;
}
