// Slide — top topics and phrases, from what you actually typed.
export default function TopicsSlide({ d }) {
  return (
    <>
      <p className="k">You kept coming back to</p>
      <ol className="top5">
        {d.top.length
          ? d.top.map(([w], i) => <li key={w}><span>{i + 1}</span>{w}</li>)
          : <li>Everything, honestly</li>}
      </ol>
      {d.phrases.length > 0 && (
        <div className="phrases">
          {d.phrases.map(([p]) => <span key={p} className="chip">“{p}”</span>)}
        </div>
      )}
      <p className="sub">From your own prompts and chat titles.</p>
    </>
  );
}
TopicsSlide.ghost = 'topics';
