import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Experts from './pages/Experts.jsx';
import PathFinder from './pages/PathFinder.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import EmployeeProfile from './pages/EmployeeProfile.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/experts" element={<Experts />} />
          <Route path="/path-finder" element={<PathFinder />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/employees/:id" element={<EmployeeProfile />} />
        </Routes>
      </main>
    </div>
  );
}
