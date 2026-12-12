export default function AsyncState({
  loading,
  error,
  empty = false,
  emptyMessage = 'Nothing here yet.',
  children,
}) {
  if (loading) {
    return (
      <div className="async-state" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <span>Loading…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="notice notice-error" role="alert">
        <strong>Could not load data</strong>
        <span>{error}</span>
      </div>
    );
  }

  if (empty) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  return children;
}
