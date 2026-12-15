"use client";
export default function Recovery({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>Bus timetable unavailable</h1>
      <button onClick={reset}>Try again</button>
      <a href="/buses">Return to bus search</a>
    </section>
  );
}
