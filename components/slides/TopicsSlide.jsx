// Slide 5 — top five words from conversation titles.
export default function TopicsSlide({ d }) {
  return (
    <>
      <p className="k">You kept coming back to</p>
      <ol className="top5">
        {d.top.length
          ? d.top.map(([w], i) => <li key={w}><span>{i + 1}</span>{w}</li>)
          : <li>Everything, honestly</li>}
      </ol>
      <p className="sub">Pulled from your conversation titles.</p>
    </>
  );
}
