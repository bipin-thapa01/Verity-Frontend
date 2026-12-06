export function LoadingState({ isBackendWaking = false }) {
  return (
    <section
      className={`loading-state${isBackendWaking ? " is-waking" : ""}`}
      aria-live="polite"
    >
      <span className="loader" />
      {isBackendWaking ? (
        <p>
          The search service may be waking after inactivity. This can take a
          little while. Keep this page open; your search will retry
          automatically.
        </p>
      ) : (
        <p>Comparing products across sources...</p>
      )}
    </section>
  );
}

export function ErrorState() {
  return (
    <section className="message-state" role="alert">
      <span className="message-icon">!</span>
      <div>
        <h2>Couldn&apos;t reach the search service</h2>
        <p>
          It may be starting up or temporarily unavailable. Please try again
          shortly.
        </p>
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
