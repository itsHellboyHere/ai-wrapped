// PreviewStack — two tilted sample story cards beside the headline.
export default function PreviewStack() {
  return (
    <div className="stack" aria-hidden="true">
      <div className="pcard back">
        <span className="chip">Peak hour</span>
        <div className="big" style={{ fontSize: 64 }}>1 am</div>
        <span className="chip">Night owl</span>
      </div>
      <div className="pcard front">
        <span className="chip">AI Wrapped 2026</span>
        <div>
          <p>You started</p>
          <div className="big">2,481</div>
          <p>conversations this year</p>
        </div>
        <span className="chip">The Midnight Builder</span>
      </div>
    </div>
  );
}
