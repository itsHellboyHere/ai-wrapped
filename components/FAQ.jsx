// FAQ — visible questions and answers (the same list is sent as FAQPage structured data).
export default function FAQ({ items, title = 'Questions, answered.' }) {
  return (
    <section className="band wrap" id="faq" style={{ paddingTop: 0 }}>
      <h2>{title}</h2>
      <div className="faq">
        {items.map(({ q, a }, i) => (
          <details key={q} open={i === 0}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
