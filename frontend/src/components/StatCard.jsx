export default function StatCard({ label, value, tone = 'blue', icon }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" aria-hidden="true">{icon}</span>
      </div>
      <div className="stat-value">{value ?? '—'}</div>
    </article>
  );
}
