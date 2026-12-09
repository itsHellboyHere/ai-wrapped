// HowItWorks — three numbered steps (a real sequence) with export instructions per AI app.
export default function HowItWorks() {
  return (
    <section className="band wrap" id="how">
      <h2>Three steps to your AI year.</h2>
      <div className="steps">
        <div className="step">
          <b>1</b>
          <h3>Export your chats</h3>
          <p>
            <strong>ChatGPT:</strong> Settings, Data controls, Export data. <strong>Claude:</strong> Settings, Privacy,
            Export data, then download the conversations link. <strong>Gemini:</strong> Google Takeout, My Activity,
            Gemini Apps, in JSON format. <strong>Grok, DeepSeek and others:</strong> use the app&apos;s data export.
          </p>
        </div>
        <div className="step">
          <b>2</b>
          <h3>Drop it here</h3>
          <p>Drop the zip as it is (for Claude, <code>conversations-000.zip</code>), or just <code>conversations.json</code>. Your recap plays in seconds.</p>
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
