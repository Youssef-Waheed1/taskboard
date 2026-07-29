import { useState } from 'react';

const STATUSES = ['To Do', 'In Progress', 'Done'];
const PRIORITIES = ['Low', 'Medium', 'High'];

export default function TaskFormModal({ initial, members, onSubmit, onDelete, onClose }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    status: initial?.status || 'To Do',
    priority: initial?.priority || 'Medium',
    dueDate: initial?.dueDate ? initial.dueDate.slice(0, 10) : '',
    assignee: initial?.assignee?.id || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isEdit = Boolean(initial);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        dueDate: form.dueDate || undefined,
        assignee: form.assignee || undefined,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this task? This cannot be undone.')) return;
    setSubmitting(true);
    try {
      await onDelete();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete task.');
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal-card task-modal" onMouseDown={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{isEdit ? 'Edit task' : 'New task'}</h2>

        {error && <div className="state-banner error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="task-title">
              Title
            </label>
            <input
              id="task-title"
              className="field-input"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              autoFocus
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="task-desc">
              Description
            </label>
            <textarea
              id="task-desc"
              className="field-textarea"
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>

          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="task-status">
                Status
              </label>
              <select
                id="task-status"
                className="field-input"
                value={form.status}
                onChange={(e) => update('status', e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="task-priority">
                Priority
              </label>
              <select
                id="task-priority"
                className="field-input"
                value={form.priority}
                onChange={(e) => update('priority', e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="task-due">
                Due date
              </label>
              <input
                id="task-due"
                type="date"
                className="field-input"
                value={form.dueDate}
                onChange={(e) => update('dueDate', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="task-assignee">
                Assignee
              </label>
              <select
                id="task-assignee"
                className="field-input"
                value={form.assignee}
                onChange={(e) => update('assignee', e.target.value)}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            {isEdit && (
              <button
                type="button"
                className="btn-ghost btn-danger"
                onClick={handleDelete}
                disabled={submitting}
              >
                Delete
              </button>
            )}
            <div style={{ flex: 1 }} />
            <button type="button" className="btn-ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-secondary" disabled={submitting}>
              {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
