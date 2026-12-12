import { useState } from 'react';

const initialValues = {
  title: '',
  description: '',
  category: 'bug',
  priority: 'medium',
  status: 'open',
  reporter: '',
  assignee: '',
};

function validate(values) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();

  if (title.length < 3 || title.length > 120) {
    errors.title = 'Enter a title between 3 and 120 characters.';
  }
  if (description.length < 10 || description.length > 2000) {
    errors.description = 'Enter a description between 10 and 2000 characters.';
  }
  if (!['bug', 'security', 'infrastructure', 'performance'].includes(values.category)) {
    errors.category = 'Choose a valid category.';
  }
  if (!['low', 'medium', 'high', 'critical'].includes(values.priority)) {
    errors.priority = 'Choose a valid priority.';
  }
  if (!['open', 'in_progress', 'resolved'].includes(values.status)) {
    errors.status = 'Choose a valid status.';
  }
  if (values.reporter.length > 100) {
    errors.reporter = 'Reporter must be 100 characters or fewer.';
  }
  if (values.assignee.length > 100) {
    errors.assignee = 'Assignee must be 100 characters or fewer.';
  }
  return errors;
}

export default function IssueForm({ initialIssue, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => ({
    ...initialValues,
    ...(initialIssue || {}),
    reporter: initialIssue?.reporter || '',
    assignee: initialIssue?.assignee || '',
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  function change(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setFormError('');
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category,
        priority: values.priority,
        status: values.status,
        reporter: values.reporter.trim(),
        assignee: values.assignee.trim(),
      };
      await onSubmit(payload);
    } catch (error) {
      setFormError(error.message || 'Unable to save this issue. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="issue-form" onSubmit={submit} noValidate>
      {formError && <div className="notice notice-error" role="alert">{formError}</div>}
      <div className="form-section">
        <div className="form-section-heading">
          <h2>Issue details</h2>
          <p>Provide a clear summary so your team can investigate.</p>
        </div>
        <div className="field">
          <label htmlFor="title">Title <span className="required-mark">*</span></label>
          <input
            id="title"
            name="title"
            value={values.title}
            onChange={change}
            minLength={3}
            maxLength={120}
            required
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'title-error' : 'title-help'}
          />
          {errors.title ? <span className="field-error" id="title-error">{errors.title}</span> : <span className="field-help" id="title-help">{values.title.length}/120 characters</span>}
        </div>
        <div className="field">
          <label htmlFor="description">Description <span className="required-mark">*</span></label>
          <textarea
            id="description"
            name="description"
            rows={6}
            value={values.description}
            onChange={change}
            minLength={10}
            maxLength={2000}
            required
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'description-error' : 'description-help'}
          />
          {errors.description ? <span className="field-error" id="description-error">{errors.description}</span> : <span className="field-help" id="description-help">{values.description.length}/2000 characters</span>}
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-heading">
          <h2>Classification</h2>
          <p>Set the type, urgency, and current status.</p>
        </div>
        <div className="form-two-column">
          <div className="field">
            <label htmlFor="category">Category <span className="required-mark">*</span></label>
            <select id="category" name="category" value={values.category} onChange={change} aria-invalid={Boolean(errors.category)}>
              <option value="bug">Bug</option>
              <option value="security">Security</option>
              <option value="infrastructure">Infrastructure</option>
              <option value="performance">Performance</option>
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
          </div>
          <div className="field">
            <label htmlFor="priority">Priority <span className="required-mark">*</span></label>
            <select id="priority" name="priority" value={values.priority} onChange={change} aria-invalid={Boolean(errors.priority)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            {errors.priority && <span className="field-error">{errors.priority}</span>}
          </div>
          <div className="field">
            <label htmlFor="status">Status <span className="required-mark">*</span></label>
            <select id="status" name="status" value={values.status} onChange={change} aria-invalid={Boolean(errors.status)}>
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
            </select>
            {errors.status && <span className="field-error">{errors.status}</span>}
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-heading">
          <h2>People <span className="optional-label">Optional</span></h2>
          <p>Track who reported or is assigned to the issue.</p>
        </div>
        <div className="form-two-column">
          <div className="field">
            <label htmlFor="reporter">Reporter</label>
            <input id="reporter" name="reporter" value={values.reporter} onChange={change} maxLength={100} aria-invalid={Boolean(errors.reporter)} />
            {errors.reporter && <span className="field-error">{errors.reporter}</span>}
          </div>
          <div className="field">
            <label htmlFor="assignee">Assignee</label>
            <input id="assignee" name="assignee" value={values.assignee} onChange={change} maxLength={100} aria-invalid={Boolean(errors.assignee)} />
            {errors.assignee && <span className="field-error">{errors.assignee}</span>}
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={saving}>
          {saving && <span className="button-spinner" aria-hidden="true" />}
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
