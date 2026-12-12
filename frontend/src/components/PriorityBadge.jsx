const labels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export default function PriorityBadge({ priority }) {
  return (
    <span className={`priority priority-${priority}`}>
      <span aria-hidden="true">◆</span>
      {labels[priority] || priority}
    </span>
  );
}
