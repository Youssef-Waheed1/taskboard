import { useState } from 'react';

export default function MembersModal({ project, currentUser, onAdd, onRemove, onClose }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const canManage = currentUser.role === 'admin' || project.owner.id === currentUser.id;

  async function handleAdd(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      await onAdd(email.trim());
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add member.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Members</h2>

        {error && <div className="state-banner error">{error}</div>}

        <ul className="member-list">
          {project.members.map((m) => (
            <li key={m.id} className="member-row">
              <span>
                {m.name}
                {m.id === project.owner.id && <span className="member-owner-tag">owner</span>}
              </span>
              {canManage && m.id !== project.owner.id && (
                <button
                  className="member-remove"
                  onClick={() => onRemove(m.id)}
                  title="Remove member"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>

        {canManage && (
          <form onSubmit={handleAdd} className="member-add-form">
            <input
              className="field-input"
              placeholder="Add member by email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button className="btn-secondary" type="submit" disabled={submitting}>
              Add
            </button>
          </form>
        )}

        <div className="modal-actions">
          <button className="btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
