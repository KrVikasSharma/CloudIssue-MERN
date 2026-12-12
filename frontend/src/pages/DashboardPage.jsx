import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats, getHealth } from '../api/client.js';
import AsyncState from '../components/AsyncState.jsx';
import IssueList from '../components/IssueList.jsx';
import StatCard from '../components/StatCard.jsx';

const categoryLabels = {
  bug: 'Bugs',
  security: 'Security',
  infrastructure: 'Infrastructure',
  performance: 'Performance',
};

const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

function SummaryGroup({ title, entries, labels, tone }) {
  const total = Object.values(entries).reduce((sum, value) => sum + value, 0);

  return (
    <section className="summary-card">
      <div className="section-heading compact-heading">
        <div>
          <h2>{title}</h2>
          <p>Issues by {title.toLowerCase()}</p>
        </div>
        <span className="summary-total">{total}</span>
      </div>
      <div className="summary-rows">
        {Object.entries(entries).map(([key, count]) => (
          <div className="summary-row" key={key}>
            <span>{labels[key] || key}</span>
            <div className="summary-progress" aria-hidden="true">
              <span
                className={`summary-bar bar-${tone}`}
                style={{ width: `${total ? Math.max((count / total) * 100, count ? 5 : 0) : 0}%` }}
              />
            </div>
            <strong>{count}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [health, setHealth] = useState('checking');

  useEffect(() => {
    let active = true;
    getHealth()
      .then(() => active && setHealth('connected'))
      .catch(() => active && setHealth('offline'));

    getDashboardStats()
      .then((data) => active && setStats(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <div className="eyebrow">OVERVIEW</div>
          <h1>Incident dashboard</h1>
          <p className="page-subtitle">A live view of issues across your workspace.</p>
        </div>
        <div className={`health-pill health-${health}`} role="status">
          <span className="health-dot" aria-hidden="true" />
          {health === 'checking' ? 'Checking backend' : health === 'connected' ? 'API connected' : 'API unavailable'}
        </div>
      </section>

      <AsyncState loading={loading} error={error}>
        {stats && (
          <>
            <section className="stat-grid" aria-label="Issue statistics">
              <StatCard label="Total issues" value={stats.total} tone="blue" icon="◈" />
              <StatCard label="Open" value={stats.open} tone="amber" icon="◷" />
              <StatCard label="In progress" value={stats.inProgress} tone="violet" icon="↻" />
              <StatCard label="Resolved" value={stats.resolved} tone="green" icon="✓" />
              <StatCard label="Critical" value={stats.critical} tone="red" icon="!" />
            </section>

            <section className="summary-grid">
              <SummaryGroup
                title="Categories"
                entries={stats.byCategory || {}}
                labels={categoryLabels}
                tone="blue"
              />
              <SummaryGroup
                title="Priorities"
                entries={stats.byPriority || {}}
                labels={priorityLabels}
                tone="violet"
              />
            </section>

            <section className="panel">
              <div className="section-heading">
                <div>
                  <h2>Recent issues</h2>
                  <p>The latest issues reported to your workspace.</p>
                </div>
                <Link to="/issues" className="text-link">View all issues <span aria-hidden="true">→</span></Link>
              </div>
              {stats.recentIssues?.length ? (
                <IssueList issues={stats.recentIssues} />
              ) : (
                <div className="empty-state dashboard-empty">
                  <div className="empty-icon" aria-hidden="true">◈</div>
                  <h3>No issues yet</h3>
                  <p>Create an issue to see it appear in your dashboard.</p>
                  <Link to="/issues/new" className="button button-primary">Create first issue</Link>
                </div>
              )}
            </section>
          </>
        )}
      </AsyncState>
    </div>
  );
}
