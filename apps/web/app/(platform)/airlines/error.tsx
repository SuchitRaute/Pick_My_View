"use client";
export default function Recovery({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>Flight explorer unavailable</h1>
      <button onClick={reset}>Try again</button>
      <a href="/airlines">Return to flight search</a>
    </section>
  );
}
