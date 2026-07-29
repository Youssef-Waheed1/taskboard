import { useState } from 'react';

export default function ProjectFormModal({ initial, onSubmit, onClose, title, submitLabel }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Project name is required.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{title}</h2>

        {error && <div className="state-banner error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="project-name">
              Project name
            </label>
            <input
              id="project-name"
              className="field-input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              autoFocus
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="project-desc">
              Description (optional)
            </label>
            <textarea
              id="project-desc"
              className="field-textarea"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-secondary" disabled={submitting}>
              {submitting ? 'Saving…' : submitLabel || 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
