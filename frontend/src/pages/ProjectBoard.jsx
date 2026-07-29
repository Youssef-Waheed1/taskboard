import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskFormModal from '../components/TaskFormModal.jsx';
import MembersModal from '../components/MembersModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api';
import './Board.css';

const STATUSES = ['To Do', 'In Progress', 'Done'];

export default function ProjectBoard() {
  const { projectId } = useParams();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState(null); // null = loading
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({ priority: '', assignee: '' });
  const [activeTask, setActiveTask] = useState(undefined); // undefined = closed, null = create, obj = edit
  const [showMembers, setShowMembers] = useState(false);

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/projects/${projectId}/tasks`),
      ]);
      setProject(projectRes.data.project);
      setTasks(tasksRes.data.tasks);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load this project.');
      setTasks([]);
    }
  }, [projectId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredTasks = useMemo(() => {
    if (!tasks) return [];
    return tasks.filter((t) => {
      if (filters.priority && t.priority !== filters.priority) return false;
      if (filters.assignee && t.assignee?.id !== filters.assignee) return false;
      return true;
    });
  }, [tasks, filters]);

  const columns = useMemo(() => {
    const grouped = { 'To Do': [], 'In Progress': [], Done: [] };
    filteredTasks.forEach((t) => {
      (grouped[t.status] || grouped['To Do']).push(t);
    });
    return grouped;
  }, [filteredTasks]);

  async function handleCreateTask(form) {
    const { data } = await api.post(`/projects/${projectId}/tasks`, form);
    setTasks((prev) => [data.task, ...prev]);
    setActiveTask(undefined);
  }

  async function handleUpdateTask(form) {
    const { data } = await api.put(`/projects/${projectId}/tasks/${activeTask.id}`, form);
    setTasks((prev) => prev.map((t) => (t.id === data.task.id ? data.task : t)));
    setActiveTask(undefined);
  }

  async function handleDeleteTask() {
    await api.delete(`/projects/${projectId}/tasks/${activeTask.id}`);
    setTasks((prev) => prev.filter((t) => t.id !== activeTask.id));
    setActiveTask(undefined);
  }

  async function handleAddMember(email) {
    const { data } = await api.post(`/projects/${projectId}/members`, { email });
    setProject(data.project);
  }

  async function handleRemoveMember(userId) {
    const { data } = await api.delete(`/projects/${projectId}/members/${userId}`);
    setProject(data.project);
  }

  if (error && !project) {
    return (
      <AppShell>
        <div className="state-banner error">{error}</div>
        <Link to="/projects" className="board-back">
          ← Back to projects
        </Link>
      </AppShell>
    );
  }

  if (!project || tasks === null) {
    return (
      <AppShell>
        <div className="page-loading">Loading project…</div>
      </AppShell>
    );
  }

  return (
    <AppShell crumb={project.name}>
      <div className="board-head">
        <Link to="/projects" className="board-back">
          ← All projects
        </Link>
        <div className="board-title-row">
          <div>
            <h1 className="board-title">{project.name}</h1>
            {project.description && <p className="board-desc">{project.description}</p>}
          </div>
          <div className="board-actions">
            <button className="btn-ghost" onClick={() => setShowMembers(true)}>
              Members ({project.members.length})
            </button>
            <button className="btn-secondary" onClick={() => setActiveTask(null)}>
              + New task
            </button>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <select
          className="filter-select"
          value={filters.priority}
          onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
        >
          <option value="">All priorities</option>
          <option value="High">High priority</option>
          <option value="Medium">Medium priority</option>
          <option value="Low">Low priority</option>
        </select>

        <select
          className="filter-select"
          value={filters.assignee}
          onChange={(e) => setFilters((f) => ({ ...f, assignee: e.target.value }))}
        >
          <option value="">Everyone</option>
          {project.members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div className="board-columns">
        {STATUSES.map((status) => (
          <div className="board-column" key={status}>
            <div className="column-head">
              <span className="column-title">{status}</span>
              <span className="column-count">{columns[status].length}</span>
            </div>
            <div className="column-tasks">
              {columns[status].length === 0 && (
                <div className="column-empty">No tasks here</div>
              )}
              {columns[status].map((task) => (
                <TaskCard key={task.id} task={task} onClick={() => setActiveTask(task)} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {activeTask !== undefined && (
        <TaskFormModal
          initial={activeTask}
          members={project.members}
          onSubmit={activeTask ? handleUpdateTask : handleCreateTask}
          onDelete={activeTask ? handleDeleteTask : undefined}
          onClose={() => setActiveTask(undefined)}
        />
      )}

      {showMembers && (
        <MembersModal
          project={project}
          currentUser={user}
          onAdd={handleAddMember}
          onRemove={handleRemoveMember}
          onClose={() => setShowMembers(false)}
        />
      )}
    </AppShell>
  );
}
