import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createIssue, getIssue, updateIssue } from '../api/client.js';
import AsyncState from '../components/AsyncState.jsx';
import IssueForm from '../components/IssueForm.jsx';

export default function IssueEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(editing);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) return undefined;
    let active = true;
    getIssue(id)
      .then((data) => active && setIssue(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [editing, id]);

  async function save(values) {
    const saved = editing
      ? await updateIssue(id, values)
      : await createIssue(values);
    navigate(`/issues/${encodeURIComponent(saved._id)}`, {
      replace: true,
      state: { notice: editing ? 'Issue updated.' : 'Issue created.' },
    });
  }

  return (
    <div className="page-stack">
      <Link to={editing ? `/issues/${encodeURIComponent(id)}` : '/issues'} className="back-link">
        <span aria-hidden="true">←</span> {editing ? 'Back to issue' : 'Back to issues'}
      </Link>
      <section className="page-heading">
        <div>
          <div className="eyebrow">{editing ? 'UPDATE RECORD' : 'NEW RECORD'}</div>
          <h1>{editing ? 'Edit issue' : 'Create an issue'}</h1>
          <p className="page-subtitle">
            {editing ? 'Update the details and classification for this issue.' : 'Capture the details your team needs to investigate.'}
          </p>
        </div>
      </section>
      <AsyncState loading={loading} error={error}>
        {(!editing || issue) && (
          <section className="panel form-panel">
            <IssueForm
              initialIssue={issue}
              onSubmit={save}
              submitLabel={editing ? 'Save changes' : 'Create issue'}
            />
          </section>
        )}
      </AsyncState>
    </div>
  );
}
