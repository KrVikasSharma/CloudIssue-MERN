import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteIssue, getIssue } from '../api/client.js';
import AsyncState from '../components/AsyncState.jsx';
import PriorityBadge from '../components/PriorityBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}

export default function IssueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    getIssue(id)
      .then((data) => active && setIssue(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  async function remove() {
    if (!window.confirm(`Delete "${issue.title}"? This action cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteIssue(id);
      navigate('/issues', { replace: true, state: { notice: 'Issue deleted.' } });
    } catch (requestError) {
      setDeleteError(requestError.message);
      setDeleting(false);
    }
  }

  return (
    <div className="page-stack">
      <Link to="/issues" className="back-link"><span aria-hidden="true">←</span> Back to issues</Link>
      <AsyncState loading={loading} error={error}>
        {issue && (
          <>
            <section className="page-heading detail-heading">
              <div>
                <div className="eyebrow">ISSUE DETAILS</div>
                <h1>{issue.title}</h1>
                <p className="page-subtitle">Reported {formatDate(issue.createdAt)}</p>
              </div>
              <div className="detail-actions">
                <Link to={`/issues/${encodeURIComponent(issue._id)}/edit`} className="button button-secondary">
                  Edit issue
                </Link>
                <button type="button" className="button button-danger" onClick={remove} disabled={deleting}>
                  {deleting ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </section>
            {deleteError && <div className="notice notice-error" role="alert">{deleteError}</div>}
            <section className="detail-layout">
              <article className="panel detail-main">
                <div className="detail-label">DESCRIPTION</div>
                <p className="detail-description">{issue.description}</p>
              </article>
              <aside className="panel detail-sidebar">
                <h2>Properties</h2>
                <dl className="property-list">
                  <div><dt>Status</dt><dd><StatusBadge status={issue.status} /></dd></div>
                  <div><dt>Priority</dt><dd><PriorityBadge priority={issue.priority} /></dd></div>
                  <div><dt>Category</dt><dd className="property-value">{issue.category}</dd></div>
                  <div><dt>Reporter</dt><dd className="property-value">{issue.reporter || 'Unassigned'}</dd></div>
                  <div><dt>Assignee</dt><dd className="property-value">{issue.assignee || 'Unassigned'}</dd></div>
                  <div><dt>Created</dt><dd className="property-value">{formatDate(issue.createdAt)}</dd></div>
                  <div><dt>Last updated</dt><dd className="property-value">{formatDate(issue.updatedAt)}</dd></div>
                </dl>
              </aside>
            </section>
          </>
        )}
      </AsyncState>
    </div>
  );
}
