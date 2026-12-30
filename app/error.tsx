"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="section">
      <h1>Programme unavailable</h1>
      <p>Please try again in a moment.</p>
      <button onClick={reset}>Try again</button>
    </section>
  );
}
