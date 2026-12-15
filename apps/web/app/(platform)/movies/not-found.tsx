export default function MissingScreening() {
  return (
    <section className="movie-empty">
      <h1>Programme entry unavailable</h1>
      <p>This film or screening is outside the demonstration programme.</p>
      <a className="film-text-link" href="/movies">
        Return to movie programme
      </a>
    </section>
  );
}
