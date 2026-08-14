import { NavLink } from 'react-router-dom';
import { LayoutGrid, Users, Route, FolderKanban, Database } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api.js';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/experts', label: 'Find Experts', icon: Users },
  { to: '/path-finder', label: 'Path Finder', icon: Route },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
];

export default function Sidebar() {
  const [health, setHealth] = useState('pending');

  useEffect(() => {
    let cancelled = false;
    const check = () =>
      api
        .health()
        .then(() => !cancelled && setHealth('ok'))
        .catch(() => !cancelled && setHealth('bad'));
    check();
    const interval = setInterval(check, 20000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark" />
        <div className="brand-text">
          Northwind
          <span>Expert Directory</span>
        </div>
      </div>

      <nav className="nav">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className={`status-dot ${health === 'ok' ? 'ok' : health === 'bad' ? 'bad' : 'pending'}`} />
        <Database size={13} style={{ flexShrink: 0 }} />
        <span>
          {health === 'ok' && 'CognoDB connected'}
          {health === 'bad' && 'Database unreachable'}
          {health === 'pending' && 'Checking database…'}
        </span>
      </div>
    </aside>
  );
}
