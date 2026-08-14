import { useParams, Link } from 'react-router-dom';
import { Route } from 'lucide-react';
import { useApi } from '../useApi.js';
import { api } from '../api.js';
import { Loading, ErrorState } from '../components/States.jsx';
import Avatar from '../components/Avatar.jsx';

export default function EmployeeProfile() {
  const { id } = useParams();
  const { data: person, loading, error, reload } = useApi(() => api.employee(id), [id]);

  if (loading) return <Loading label="Loading profile…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <div className="card" style={{ display: 'flex', gap: 18, alignItems: 'center', marginBottom: 20 }}>
        <Avatar name={person.name} size="lg" />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 21 }}>{person.name}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 2 }}>
            {person.title} · {person.department}
          </p>
          <p className="mono" style={{ color: 'var(--text-faint)', fontSize: 12, marginTop: 4 }}>
            {person.email}
          </p>
        </div>
        <Link to={`/path-finder`} className="btn btn-ghost">
          <Route size={15} /> Find a path to them
        </Link>
      </div>

      <div className="grid grid-cols-2">
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: 12 }}>Skills</h3>
          {person.skills.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No skills recorded.</p>}
          {person.skills.map((s) => (
            <div key={s.name} className="list-row" style={{ borderColor: 'var(--border-soft)' }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{s.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-faint)' }}>{s.category}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.years}y</span>
                <div className="level-bar">
                  <div className="level-bar-fill" style={{ width: `${(s.level / 5) * 100}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, marginBottom: 12 }}>Reporting line</h3>
            {person.manager ? (
              <Link to={`/employees/${person.manager.id}`} className="list-row">
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{person.manager.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{person.manager.title}</div>
                </div>
                <span className="pill muted">Manager</span>
              </Link>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No manager — top of the org chart.</p>
            )}
            {person.reports.map((r) => (
              <Link key={r.id} to={`/employees/${r.id}`} className="list-row">
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.title}</div>
                </div>
                <span className="pill muted">Report</span>
              </Link>
            ))}
          </div>

          <div className="card">
            <h3 style={{ fontSize: 15, marginBottom: 12 }}>Projects</h3>
            {person.projects.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Not on a project yet.</p>}
            {person.projects.map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`} className="list-row">
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.role}</div>
                </div>
                <span className="pill muted">{p.status}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
