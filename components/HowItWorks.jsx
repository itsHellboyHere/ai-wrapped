// HowItWorks — three numbered steps (a real sequence). On an app page, step 1 shows that app's export steps.
export default function HowItWorks({ app }) {
  return (
    <section className="band wrap" id="how">
      <h2>{app ? `Get your ${app.name} Wrapped in three steps.` : 'Three steps to your AI year.'}</h2>
      <div className="steps">
        <div className="step">
          <b>1</b>
          <h3>Export your {app ? `${app.name} ` : ''}chats</h3>
          {app ? (
            <ol className="substeps">{app.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          ) : (
            <p>
              <strong>ChatGPT:</strong> Settings, Data controls, Export data. <strong>Claude:</strong> Settings, Privacy,
              Export data, then download the conversations link. <strong>Gemini:</strong> Google Takeout, My Activity,
              then only Gemini Apps (not the separate Gemini product). <strong>Muse:</strong> Settings, Data controls, Export your information. <strong>Grok, DeepSeek and others:</strong> use the app&apos;s data export.
            </p>
          )}
        </div>
        <div className="step">
          <b>2</b>
          <h3>Drop it here</h3>
          <p>Drop the zip as it is, or just the .json file with your conversations. Your recap plays in seconds, even for exports over 100 MB.</p>
        </div>
        <div className="step">
          <b>3</b>
          <h3>Share your card</h3>
          <p>Get a story or post image and send it straight to Instagram, WhatsApp, X, LinkedIn and more.</p>
        </div>
      </div>
    </section>
  );
}
