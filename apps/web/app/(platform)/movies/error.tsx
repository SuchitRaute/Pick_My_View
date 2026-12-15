"use client";
export default function MoviesError({ reset }: { reset: () => void }) {
  return (
    <section className="movie-empty">
      <h1>Movies could not load</h1>
      <p role="alert">Try loading the programme again.</p>
      <div className="movie-actions">
        <button onClick={reset}>Try again</button>
        <a href="/movies">Return to movie programme</a>
      </div>
    </section>
  );
}
