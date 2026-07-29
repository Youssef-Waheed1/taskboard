import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import ProjectFormModal from '../components/ProjectFormModal.jsx';
import api from '../services/api';
import './Projects.css';

export default function Projects() {
  const [projects, setProjects] = useState(null); // null = loading
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  async function loadProjects() {
    setError('');
    try {
      const { data } = await api.get('/projects');
      setProjects(data.projects);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load projects.');
      setProjects([]);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function handleCreate(form) {
    const { data } = await api.post('/projects', form);
    setProjects((prev) => [data.project, ...(prev || [])]);
    setShowCreate(false);
  }

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <p className="page-eyebrow">Workspace</p>
          <h1 className="page-title">Projects</h1>
        </div>
        <button className="btn-secondary" onClick={() => setShowCreate(true)}>
          + New project
        </button>
      </div>

      {error && <div className="state-banner error">{error}</div>}

      {projects === null && <div className="page-loading">Loading projects…</div>}

      {projects !== null && projects.length === 0 && !error && (
        <div className="empty-state">
          <h2 className="empty-state-title">No projects yet</h2>
          <p>Create your first project to start tracking tasks with your team.</p>
          <button className="btn-secondary" onClick={() => setShowCreate(true)}>
            + New project
          </button>
        </div>
      )}

      {projects !== null && projects.length > 0 && (
        <div className="project-grid">
          {projects.map((p) => (
            <Link key={p.id} to={`/projects/${p.id}`} className="project-card">
              <h3 className="project-card-name">{p.name}</h3>
              <p className="project-card-desc">{p.description || 'No description provided.'}</p>
              <div className="project-card-footer">
                <span>owner · {p.owner?.name}</span>
                <span className="project-card-members">{p.members?.length || 0} members</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showCreate && (
        <ProjectFormModal
          title="New project"
          submitLabel="Create project"
          onSubmit={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}
    </AppShell>
  );
}
