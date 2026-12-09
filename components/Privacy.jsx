// Privacy — what happens to the user's data.
export default function Privacy() {
  return (
    <section className="band wrap" id="privacy" style={{ paddingTop: 0 }}>
      <div className="privacy">
        <h2>Your chats stay on your device.</h2>
        <ul>
          <li>The file is read inside your browser. Nothing is sent to any server.</li>
          <li>Your prompts are read inside your browser to find topics and habits. They are never stored, sent or shown to anyone.</li>
          <li>Your share card holds only the stats you see on it.</li>
        </ul>
      </div>
    </section>
  );
}
