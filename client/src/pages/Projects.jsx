import { Link } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { api } from '../api.js';
import { Loading, ErrorState } from '../components/States.jsx';

const STATUS_PILL = {
  Active: 'good',
  Completed: 'accent',
  Planned: 'gold',
};

export default function Projects() {
  const { data, loading, error, reload } = useApi(() => api.projects(), []);

  return (
    <>
      <div className="page-header">
        <div className="eyebrow">Project graph</div>
        <h1>Projects</h1>
        <p>Every project's required skills, current team, and — where the team falls short — who could fill the gap.</p>
      </div>

      {loading && <Loading label="Loading projects…" />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && (
        <div className="grid grid-cols-2">
          {data.map((p) => (
            <Link key={p.id} to={`/projects/${p.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <h3 style={{ fontSize: 16 }}>{p.name}</h3>
                <span className={`pill ${STATUS_PILL[p.status] || 'muted'}`}>{p.status}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>{p.description}</p>
              <span className="pill muted">{p.teamSize} on team</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
