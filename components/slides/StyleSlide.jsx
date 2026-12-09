// Slide — how you talk to AI: prompt length, questions, code, Hinglish.
import { fmt } from '@/lib/format';

const pct = (x) => `${Math.round(x * 100)}%`;

export default function StyleSlide({ d }) {
  const tiles = [
    ['Words per prompt', fmt(d.avgWords)],
    ['Longest prompt', `${fmt(d.longestPrompt)} words`],
    ['Prompts that were questions', pct(d.qShare)],
    d.code > 0 ? ['Prompts with code', fmt(d.code)] : null,
    d.hinglish > 0 ? ['Prompts in Hinglish', pct(d.hiShare)] : null,
    d.whys > 0 ? ['Times you asked “why”', fmt(d.whys)] : null,
  ].filter(Boolean).slice(0, 4);
  const lead = d.avgWords >= 40 ? 'You write essays, not prompts.'
    : d.avgWords <= 8 ? 'Short, sharp, to the point.'
    : d.qShare >= 0.5 ? 'Mostly questions. Curious mind.'
    : 'Clear asks, clear answers.';
  return (
    <>
      <p className="k">How you talk to AI</p>
      <h2 className="mid">{lead}</h2>
      <div className="tiles">
        {tiles.map(([k, v]) => <div key={k}><strong>{v}</strong><small>{k}</small></div>)}
      </div>
    </>
  );
}
StyleSlide.ghost = 'style';
