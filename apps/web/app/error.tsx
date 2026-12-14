"use client";
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>This page could not open</h1>
      <p role="alert">Please try loading the page again.</p>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
