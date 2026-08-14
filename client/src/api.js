const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`);
  } catch {
    throw new Error('Could not reach the API server. Is it running?');
  }

  let body = null;
  try {
    body = await res.json();
  } catch {
    // no JSON body
  }

  if (!res.ok) {
    throw new Error(body?.error || `Request failed (${res.status})`);
  }

  return body;
}

export const api = {
  health: () => request('/api/health'),
  employees: (params = {}) => request(`/api/employees?${new URLSearchParams(params)}`),
  departments: () => request('/api/employees/meta/departments'),
  employee: (id) => request(`/api/employees/${encodeURIComponent(id)}`),
  skills: () => request('/api/skills'),
  experts: (skillName, params = {}) =>
    request(`/api/skills/${encodeURIComponent(skillName)}/experts?${new URLSearchParams(params)}`),
  path: (from, to, maxHops = 6) =>
    request(`/api/path?${new URLSearchParams({ from, to, maxHops })}`),
  projects: () => request('/api/projects'),
  project: (id) => request(`/api/projects/${encodeURIComponent(id)}`),
};
