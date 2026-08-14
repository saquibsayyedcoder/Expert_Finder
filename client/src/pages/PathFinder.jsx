import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Route, ArrowRight, Ban } from 'lucide-react';
import { useApi } from '../useApi.js';
import { api } from '../api.js';
import { Loading, ErrorState, Empty } from '../components/States.jsx';
import Avatar from '../components/Avatar.jsx';

export default function PathFinder() {
  const employees = useApi(() => api.employees(), []);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [query, setQuery] = useState(null); // { from, to } once submitted

  const result = useApi(
    () => (query ? api.path(query.from, query.to) : Promise.resolve(null)),
    [query]
  );

  const submit = (e) => {
    e.preventDefault();
    if (from && to && from !== to) setQuery({ from, to });
  };

  return (
    <>
      <div className="page-header">
        <div className="eyebrow">Collaboration graph</div>
        <h1>Trace an introduction path</h1>
        <p>
          Find the shortest chain of colleagues connecting two people — a shortest-path traversal over the
          collaboration graph that a relational database would need an open-ended recursive join to approximate.
        </p>
      </div>

      <form className="card" onSubmit={submit} style={{ marginBottom: 20 }}>
        <div className="grid grid-cols-3">
          <div>
            <label className="field-label">From</label>
            <EmployeeSelect employees={employees.data} value={from} onChange={setFrom} placeholder="Start with…" />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 9 }}>
            <ArrowRight size={18} color="var(--text-faint)" />
          </div>
          <div>
            <label className="field-label">To</label>
            <EmployeeSelect employees={employees.data} value={to} onChange={setTo} placeholder="Reach…" />
          </div>
        </div>
        <button className="btn" type="submit" disabled={!from || !to || from === to} style={{ marginTop: 16 }}>
          <Route size={15} /> Find the path
        </button>
        {from && to && from === to && (
          <p style={{ color: 'var(--bad)', fontSize: 12.5, marginTop: 8 }}>Pick two different people.</p>
        )}
      </form>

      {!query && <Empty icon={Route} title="No path traced yet" body="Choose a start and end person, then find the path." />}

      {query && result.loading && <Loading label="Walking the collaboration graph…" />}
      {query && result.error && <ErrorState message={result.error} onRetry={result.reload} />}

      {query && !result.loading && !result.error && result.data && (
        <div className="card">
          {!result.data.found && (
            <Empty icon={Ban} title="No path found" body={`No chain of collaborators connects these two people within 6 hops.`} />
          )}
          {result.data.found && result.data.hops === 0 && (
            <Empty icon={Route} title="That's the same person" />
          )}
          {result.data.found && result.data.hops > 0 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <h3 style={{ fontSize: 15 }}>
                  {result.data.hops} hop{result.data.hops > 1 ? 's' : ''} apart
                </h3>
                <span className="pill accent">shortestPath</span>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 4 }}>
                The warmest introduction chain, based on shared projects and reporting lines.
              </p>

              <div className="path-canvas">
                {result.data.nodes.map((node, i) => (
                  <PathSegment key={node.id} node={node} index={i} isLast={i === result.data.nodes.length - 1} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

function PathSegment({ node, index, isLast }) {
  return (
    <>
      <Link to={`/employees/${node.id}`} className="path-node" style={{ textDecoration: 'none', color: 'inherit' }}>
        <Avatar name={node.name} size="lg" />
        <span className="name">{node.name}</span>
        <span className="title">{node.title}</span>
      </Link>
      {!isLast && (
        <div className="path-edge">
          <span className="pulse" style={{ '--delay': `${index * 0.25}s` }} />
        </div>
      )}
    </>
  );
}

function EmployeeSelect({ employees, value, onChange, placeholder }) {
  if (!employees) return <Loading label="Loading people…" />;
  return (
    <select className="select" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {employees.map((e) => (
        <option key={e.id} value={e.id}>
          {e.name} — {e.department}
        </option>
      ))}
    </select>
  );
}
