const PRIORITY_STYLES = {
  High: { color: '#b3261e', bg: '#fdecea' },
  Medium: { color: '#8a5a00', bg: '#fbf0da' },
  Low: { color: '#2f6f4e', bg: '#e3ede7' },
};

function formatDate(d) {
  if (!d) return null;
  return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function TaskCard({ task, onClick }) {
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
  const due = formatDate(task.dueDate);
  const isOverdue = task.dueDate && task.status !== 'Done' && new Date(task.dueDate) < new Date();

  return (
    <button className="task-card" onClick={onClick}>
      <div className="task-card-top">
        <span
          className="task-priority-tag"
          style={{ color: priorityStyle.color, background: priorityStyle.bg }}
        >
          {task.priority}
        </span>
        {due && (
          <span className={`task-due ${isOverdue ? 'overdue' : ''}`}>{due}</span>
        )}
      </div>
      <p className="task-card-title">{task.title}</p>
      {task.description && <p className="task-card-desc">{task.description}</p>}
      <div className="task-card-footer">
        <span className="task-assignee">
          {task.assignee ? task.assignee.name : 'Unassigned'}
        </span>
      </div>
    </button>
  );
}
