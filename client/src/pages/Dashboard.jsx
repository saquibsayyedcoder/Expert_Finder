import { Link } from 'react-router-dom';
import { Users, Sparkles, FolderKanban, ArrowUpRight } from 'lucide-react';
import { useApi } from '../useApi.js';
import { api } from '../api.js';
import { Loading, ErrorState } from '../components/States.jsx';

export default function Dashboard() {
  const employees = useApi(() => api.employees(), []);
  const skills = useApi(() => api.skills(), []);
  const projects = useApi(() => api.projects(), []);

  const loading = employees.loading || skills.loading || projects.loading;
  const error = employees.error || skills.error || projects.error;

  const byDepartment = {};
  (employees.data || []).forEach((e) => {
    byDepartment[e.department] = (byDepartment[e.department] || 0) + 1;
  });

  return (
    <>
      <div className="page-header">
        <div className="eyebrow">Northwind Labs · Internal Directory</div>
        <h1>Who knows what, and how to reach them</h1>
        <p>
          A graph of every employee, skill, and project at Northwind Labs — built to answer questions a
          spreadsheet can't: who's the nearest expert, and how do I get introduced?
        </p>
      </div>

      {loading && <Loading label="Loading the org graph…" />}
      {!loading && error && <ErrorState message={error} onRetry={() => { employees.reload(); skills.reload(); projects.reload(); }} />}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-3" style={{ marginBottom: 20 }}>
            <div className="card stat-card">
              <Users size={18} color="var(--accent)" />
              <span className="value">{employees.data.length}</span>
              <span className="label">Employees across {Object.keys(byDepartment).length} departments</span>
            </div>
            <div className="card stat-card">
              <Sparkles size={18} color="var(--gold)" />
              <span className="value">{skills.data.length}</span>
              <span className="label">Distinct skills tracked</span>
            </div>
            <div className="card stat-card">
              <FolderKanban size={18} color="var(--good)" />
              <span className="value">{projects.data.length}</span>
              <span className="label">Active &amp; past projects</span>
            </div>
          </div>

          <div className="grid grid-cols-2">
            <div className="card">
              <h3 style={{ marginBottom: 14, fontSize: 15 }}>Headcount by department</h3>
              {Object.entries(byDepartment)
                .sort((a, b) => b[1] - a[1])
                .map(([dept, count]) => (
                  <div key={dept} className="list-row" style={{ borderColor: 'var(--border-soft)' }}>
                    <span style={{ fontSize: 13.5 }}>{dept}</span>
                    <span className="pill muted">{count}</span>
                  </div>
                ))}
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 14, fontSize: 15 }}>Jump in</h3>
              <QuickLink to="/experts" title="Find an expert" body="Search any skill and rank who holds it." />
              <QuickLink to="/path-finder" title="Trace an introduction path" body="Shortest chain of colleagues between two people." />
              <QuickLink to="/projects" title="Check a project's skill gaps" body="See who's missing and who could fill in." />
            </div>
          </div>
        </>
      )}
    </>
  );
}

function QuickLink({ to, title, body }) {
  return (
    <Link to={to} className="list-row" style={{ borderColor: 'var(--border-soft)' }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{title}</div>
        <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{body}</div>
      </div>
      <ArrowUpRight size={16} color="var(--text-faint)" />
    </Link>
  );
}
