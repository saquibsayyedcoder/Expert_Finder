import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useApi } from '../useApi.js';
import { api } from '../api.js';
import { Loading, ErrorState } from '../components/States.jsx';
import Avatar from '../components/Avatar.jsx';

const STATUS_PILL = { Active: 'good', Completed: 'accent', Planned: 'gold' };

export default function ProjectDetail() {
  const { id } = useParams();
  const { data: project, loading, error, reload } = useApi(() => api.project(id), [id]);

  if (loading) return <Loading label="Loading project…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <div className="page-header">
        <div className="eyebrow">
          <Link to="/projects" style={{ color: 'var(--gold)' }}>
            Projects
          </Link>{' '}
          / {project.name}
        </div>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {project.name}
          <span className={`pill ${STATUS_PILL[project.status] || 'muted'}`}>{project.status}</span>
        </h1>
        <p>{project.description}</p>
      </div>

      <div className="grid grid-cols-2">
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: 12 }}>Team</h3>
          {project.team.map((m) => (
            <Link key={m.id} to={`/employees/${m.id}`} className="list-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={m.name} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{m.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{m.title}</div>
                </div>
              </div>
              <span className="pill muted">{m.role}</span>
            </Link>
          ))}
        </div>

        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: 12 }}>Required skill coverage</h3>
          {project.coverage.map((c) => (
            <div key={c.skill} className="list-row" style={{ borderColor: 'var(--border-soft)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {c.covered ? (
                  <CheckCircle2 size={16} color="var(--good)" />
                ) : (
                  <XCircle size={16} color="var(--bad)" />
                )}
                <span style={{ fontSize: 13.5 }}>{c.skill}</span>
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>
                {c.covered ? c.coveredBy.join(', ') : 'Not covered'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {project.gaps.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
            <h3 style={{ fontSize: 15 }}>Closing the gap</h3>
            <span className="pill bad">{project.gaps.length} skill(s) uncovered</span>
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 12 }}>
            For each missing skill, the closest company-wide expert by collaboration distance from the current
            team.
          </p>
          {project.suggestions.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              No reachable expert found within 5 hops for these gaps.
            </p>
          )}
          {project.suggestions.map((sug) => (
            <Link key={sug.skill} to={`/employees/${sug.expert.id}`} className="list-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={sug.expert.name} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{sug.expert.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{sug.expert.title}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="pill gold">{sug.skill} · L{sug.level}</span>
                <span className="pill muted">{sug.hops} hop{sug.hops > 1 ? 's' : ''} away</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
