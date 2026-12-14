"use client";
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>The seat studio could not open</h1>
      <p role="alert">Please try loading the studio again.</p>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
