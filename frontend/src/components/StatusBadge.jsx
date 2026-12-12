const labels = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge badge-status status-${status}`}>
      <span className="badge-dot" aria-hidden="true" />
      {labels[status] || status}
    </span>
  );
}
