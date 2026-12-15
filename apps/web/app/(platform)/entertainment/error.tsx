"use client";
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <section role="alert">
      <h1>Programme unavailable</h1>
      <button onClick={reset}>Try again</button>{" "}
      <a href="/entertainment">Return to live events</a>
    </section>
  );
}
