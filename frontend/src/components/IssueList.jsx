import { Link } from 'react-router-dom';
import PriorityBadge from './PriorityBadge.jsx';
import StatusBadge from './StatusBadge.jsx';

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

export default function IssueList({ issues }) {
  return (
    <div className="issue-list">
      <div className="issue-table-wrap">
        <table className="issue-table">
          <thead>
            <tr>
              <th scope="col">Issue</th>
              <th scope="col">Category</th>
              <th scope="col">Priority</th>
              <th scope="col">Status</th>
              <th scope="col">Updated</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((issue) => (
              <tr key={issue._id}>
                <td data-label="Issue">
                  <Link className="issue-title" to={`/issues/${encodeURIComponent(issue._id)}`}>
                    {issue.title}
                  </Link>
                  <span className="issue-description">{issue.description}</span>
                </td>
                <td data-label="Category"><span className="category-text">{issue.category}</span></td>
                <td data-label="Priority"><PriorityBadge priority={issue.priority} /></td>
                <td data-label="Status"><StatusBadge status={issue.status} /></td>
                <td data-label="Updated" className="date-cell">{formatDate(issue.updatedAt || issue.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
