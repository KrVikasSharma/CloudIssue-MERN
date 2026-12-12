import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getIssues } from '../api/client.js';
import AsyncState from '../components/AsyncState.jsx';
import IssueList from '../components/IssueList.jsx';

const initialFilters = {
  q: '',
  category: '',
  priority: '',
  status: '',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
  limit: 20,
};

export default function IssuesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...initialFilters,
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    priority: searchParams.get('priority') || '',
    status: searchParams.get('status') || '',
    sortBy: searchParams.get('sortBy') || initialFilters.sortBy,
    order: searchParams.get('order') || initialFilters.order,
    page: Number(searchParams.get('page')) || 1,
  }));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestVersion = useRef(0);

  const loadIssues = useCallback(async (nextFilters) => {
    const version = ++requestVersion.current;
    setLoading(true);
    setError('');
    try {
      const payload = await getIssues(nextFilters);
      if (version === requestVersion.current) {
        setResult(payload);
      }
    } catch (requestError) {
      if (version === requestVersion.current) {
        setError(requestError.message);
      }
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = {};
      for (const [key, value] of Object.entries(filters)) {
        if (value && value !== initialFilters[key]) params[key] = value;
      }
      setSearchParams(params, { replace: true });
      loadIssues(filters);
    }, 250);
    return () => {
      window.clearTimeout(timer);
      requestVersion.current += 1;
    };
  }, [filters, loadIssues, setSearchParams]);

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value, page: 1 }));
  }

  function resetFilters() {
    setFilters(initialFilters);
  }

  const pagination = result?.pagination;
  const pageCount = Math.max(pagination?.totalPages || 1, 1);

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <div className="eyebrow">ISSUE MANAGEMENT</div>
          <h1>All issues</h1>
          <p className="page-subtitle">Search, filter, and manage reported issues.</p>
        </div>
        <Link to="/issues/new" className="button button-primary">
          <span aria-hidden="true">＋</span> Create issue
        </Link>
      </section>

      <section className="panel issue-panel">
        <form className="filter-toolbar" onSubmit={(event) => event.preventDefault()}>
          <label className="search-field">
            <span className="sr-only">Search issues</span>
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              name="q"
              value={filters.q}
              onChange={changeFilter}
              maxLength={100}
              placeholder="Search title or description..."
            />
          </label>
          <label className="filter-select">
            <span className="sr-only">Category</span>
            <select name="category" value={filters.category} onChange={changeFilter}>
              <option value="">All categories</option>
              <option value="bug">Bug</option>
              <option value="security">Security</option>
              <option value="infrastructure">Infrastructure</option>
              <option value="performance">Performance</option>
            </select>
          </label>
          <label className="filter-select">
            <span className="sr-only">Priority</span>
            <select name="priority" value={filters.priority} onChange={changeFilter}>
              <option value="">All priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </label>
          <label className="filter-select">
            <span className="sr-only">Status</span>
            <select name="status" value={filters.status} onChange={changeFilter}>
              <option value="">All statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </label>
          <label className="filter-select sort-select">
            <span className="sr-only">Sort issues by</span>
            <select
              aria-label="Sort issues by"
              value={`${filters.sortBy}:${filters.order}`}
              onChange={(event) => {
                const [sortBy, order] = event.target.value.split(':');
                setFilters((current) => ({ ...current, sortBy, order, page: 1 }));
              }}
            >
              <option value="createdAt:desc">Newest first</option>
              <option value="createdAt:asc">Oldest first</option>
              <option value="updatedAt:desc">Recently updated</option>
              <option value="title:asc">Title A–Z</option>
              <option value="priority:desc">Priority high–low</option>
            </select>
          </label>
          <button type="button" className="button button-quiet reset-button" onClick={resetFilters}>
            Reset
          </button>
        </form>

        <div className="list-meta">
          <span>
            {pagination ? (
              <>
                <strong>{pagination.total}</strong> {pagination.total === 1 ? 'issue' : 'issues'}
              </>
            ) : 'Issues'}
          </span>
          {pagination?.total > 0 && (
            <span>Page {pagination.page} of {pageCount}</span>
          )}
        </div>

        <AsyncState
          loading={loading}
          error={error}
          empty={Boolean(result && result.data.length === 0)}
          emptyMessage={
            filters.q || filters.category || filters.priority || filters.status
              ? 'No issues match these filters. Try changing or resetting your search.'
              : 'No issues have been reported yet.'
          }
        >
          {result && <IssueList issues={result.data} />}
        </AsyncState>

        {pagination?.total > 0 && (
          <div className="pagination">
            <span className="pagination-summary">
              Showing {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </span>
            <div className="pagination-actions">
              <button
                type="button"
                className="button button-secondary button-small"
                disabled={pagination.page <= 1 || loading}
                onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}
              >
                Previous
              </button>
              <button
                type="button"
                className="button button-secondary button-small"
                disabled={pagination.page >= pageCount || loading}
                onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
