// reader.js — opens dropped files (.json or .zip) and turns them into slim conversation lists.
// Runs inside the background worker (worker.js) so big exports (100+ MB) don't freeze the page,
// and on the main page as a fallback if a browser blocks workers.
// Only timestamps, word counts and titles are kept; message text is dropped right after counting.
self.W = self.W || {};
(function (W) {
  const size = n => n >= 1048576 ? Math.round(n / 1048576) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  const CHAT_NAME = /conversation|chat|myactivity|grok|history|messages/i;

  W.readFiles = async function (files, say, loadZip) {
    let items = [], manifest = null;

    const take = (txt, label) => {
      say('Working out your stats from ' + label + '…');
      let j; try { j = JSON.parse(txt); } catch (e) { return; }
      txt = null;
      try {
        for (const c of W.extract(j)) { delete c.msgs.firstText; items.push(c); }
      } catch (e) { if (e.manifest) manifest = e; else throw e; }
    };

    for (const f of files) {
      if (!/\.zip$/i.test(f.name)) { say('Reading ' + f.name + ' (' + size(f.size) + ')…'); take(await f.text(), f.name); continue; }

      say('Opening ' + f.name + ' (' + size(f.size) + ')…');
      await loadZip();
      const z = await self.JSZip.loadAsync(f);
      const all = Object.values(z.files).filter(x => !x.dir && /\.json$/i.test(x.name) && !/(^|\/)__MACOSX\//.test(x.name));
      const conv = all.filter(x => CHAT_NAME.test(x.name));
      const pick = conv.length ? conv : all;
      if (!pick.length) {
        if (Object.keys(z.files).some(n => /MyActivity\.html$/i.test(n))) throw new Error('This Google Takeout is in HTML. Export again and pick JSON as the format for My Activity, then drop that zip here.');
        throw new Error('No chat files found inside this zip. Drop the export zip that holds your conversations.');
      }
      // one file at a time, so only one big text is in memory at once
      for (const x of pick) {
        say('Unzipping ' + x.name.split('/').pop() + '…');
        take(await x.async('string'), x.name.split('/').pop());
      }
    }
    if (!items.length) throw manifest || new Error('No chats found. Drop conversations.json, or the export zip that has your conversations in it.');
    return items;
  };
})(self.W);
