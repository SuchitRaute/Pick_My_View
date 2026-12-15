"use client";
export default function Recovery({ reset }: { reset: () => void }) {
  return (
    <section role="alert">
      <h1>Timetable unavailable</h1>
      <button onClick={reset}>Try again</button>{" "}
      <a href="/railways">Return to railway search</a>
    </section>
  );
}
