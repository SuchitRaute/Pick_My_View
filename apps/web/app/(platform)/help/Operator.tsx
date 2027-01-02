const contact = "suchitraute28@gmail.com";

export function Operator() {
  return (
    <section className="credits" aria-labelledby="operator">
      <h2 id="operator">Support and privacy</h2>
      <p>
        Suchit Raute, an independent developer, runs PickMyView as a
        non-commercial demonstration. For help, accessibility feedback or a
        privacy request, email <a href={`mailto:${contact}`}>{contact}</a>.
      </p>
      <p>
        Describe the step you reached and what you need. Leave out passwords,
        one-time codes, identity documents, booking references and payment
        details.
      </p>
    </section>
  );
}
