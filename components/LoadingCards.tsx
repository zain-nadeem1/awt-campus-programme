export function LoadingCards({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="skeletons">
      <span className="sr-only">{label}</span>
      {[1, 2, 3].map((n) => (
        <div key={n} className="skeleton" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}
