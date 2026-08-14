import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useApi } from '../useApi.js';
import { api } from '../api.js';
import { Loading, ErrorState, Empty } from '../components/States.jsx';
import Avatar from '../components/Avatar.jsx';

export default function Experts() {
  const skills = useApi(() => api.skills(), []);
  const departments = useApi(() => api.departments(), []);

  const [selectedSkill, setSelectedSkill] = useState('');
  const [department, setDepartment] = useState('');
  const [minLevel, setMinLevel] = useState(1);

  const results = useApi(
    () => (selectedSkill ? api.experts(selectedSkill, { department, minLevel }) : Promise.resolve(null)),
    [selectedSkill, department, minLevel]
  );

  return (
    <>
      <div className="page-header">
        <div className="eyebrow">Skill graph</div>
        <h1>Find an expert</h1>
        <p>
          Pick a skill to rank who holds it directly. We'll also surface people who don't have it yet but hold a
          closely related skill — a two-hop traversal through the skill graph.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="grid grid-cols-3">
          <div>
            <label className="field-label">Skill</label>
            {skills.loading ? (
              <Loading label="Loading skills…" />
            ) : (
              <select className="select" value={selectedSkill} onChange={(e) => setSelectedSkill(e.target.value)}>
                <option value="">Select a skill…</option>
                {Object.entries(groupBy(skills.data || [], 'category')).map(([cat, list]) => (
                  <optgroup key={cat} label={cat}>
                    {list.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name} ({s.expertCount})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="field-label">Department</label>
            <select className="select" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="">Any department</option>
              {(departments.data || []).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label">Minimum level ({minLevel}/5)</label>
            <input
              type="range"
              min={1}
              max={5}
              value={minLevel}
              onChange={(e) => setMinLevel(Number(e.target.value))}
              style={{ width: '100%', marginTop: 12 }}
            />
          </div>
        </div>
      </div>

      {!selectedSkill && (
        <Empty icon={Search} title="Choose a skill to search" body="Results include direct experts and related-skill growth candidates." />
      )}

      {selectedSkill && results.loading && <Loading label={`Searching for ${selectedSkill} experts…`} />}
      {selectedSkill && results.error && <ErrorState message={results.error} onRetry={results.reload} />}

      {selectedSkill && !results.loading && !results.error && results.data && (
        <>
          <Section title={`Direct experts in ${selectedSkill}`} count={results.data.directExperts.length}>
            {results.data.directExperts.length === 0 && (
              <Empty title="No direct matches" body="Nobody meets that level/department filter yet. Try lowering the minimum level." />
            )}
            {results.data.directExperts.map((p) => (
              <Link key={p.id} to={`/employees/${p.id}`} className="list-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar name={p.name} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{p.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {p.title} · {p.department}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="pill gold">
                    L{p.level} · {p.years}y
                  </span>
                  <div className="level-bar">
                    <div className="level-bar-fill" style={{ width: `${(p.level / 5) * 100}%` }} />
                  </div>
                </div>
              </Link>
            ))}
          </Section>

          {results.data.growthCandidates.length > 0 && (
            <Section
              title="Growth candidates"
              count={results.data.growthCandidates.length}
              subtitle={`People without ${selectedSkill}, but strong in a closely related skill`}
            >
              {results.data.growthCandidates.map((p) => (
                <Link key={p.id} to={`/employees/${p.id}`} className="list-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar name={p.name} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{p.name}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        {p.title} · {p.department}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>via</span>
                    {p.viaSkills.map((v) => (
                      <span key={v} className="pill accent">
                        {v}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </Section>
          )}
        </>
      )}
    </>
  );
}

function Section({ title, count, subtitle, children }) {
  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: subtitle ? 2 : 10 }}>
        <h3 style={{ fontSize: 15 }}>{title}</h3>
        <span className="pill muted">{count}</span>
      </div>
      {subtitle && <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 10 }}>{subtitle}</p>}
      {children}
    </div>
  );
}

function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    (acc[item[key]] ||= []).push(item);
    return acc;
  }, {});
}
