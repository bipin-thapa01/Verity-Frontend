export function LoadingState() {
  return (
    <section className="loading-state" aria-live="polite">
      <span className="loader" />
      <p>Comparing products across sources...</p>
    </section>
  );
}

export function ErrorState() {
  return (
    <section className="message-state" role="alert">
      <span className="message-icon">!</span>
      <div>
        <h2>Couldn&apos;t reach the search service</h2>
        <p>Make sure the API at localhost:8000 is running, then try again.</p>
      </div>
    </section>
  );
}

export function EmptyState() {
  return (
    <section className="message-state">
      <span className="message-icon">0</span>
      <div>
        <h2>No products found</h2>
        <p>Try a more general search or check the spelling.</p>
      </div>
    </section>
  );
}
