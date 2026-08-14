// Hand-crafted, deterministic demo dataset for a fictional company, "Northwind
// Labs". Small enough to comfortably fit the CognoDB free tier, structured so
// every feature in the app (expert search, related-skill growth candidates,
// introduction paths, and project skill-gap suggestions) has something
// meaningful to show.

export const departments = [
  'Executive',
  'Engineering',
  'Platform & Cloud',
  'Data & ML',
  'Design',
  'Product',
  'Customer Success',
];

export const skills = [
  { name: 'JavaScript', category: 'Programming' },
  { name: 'TypeScript', category: 'Programming' },
  { name: 'Python', category: 'Programming' },
  { name: 'Go', category: 'Programming' },
  { name: 'Rust', category: 'Programming' },
  { name: 'Java', category: 'Programming' },
  { name: 'AWS', category: 'Cloud & Infra' },
  { name: 'Kubernetes', category: 'Cloud & Infra' },
  { name: 'Docker', category: 'Cloud & Infra' },
  { name: 'Terraform', category: 'Cloud & Infra' },
  { name: 'Machine Learning', category: 'Data & ML' },
  { name: 'Data Engineering', category: 'Data & ML' },
  { name: 'SQL', category: 'Data & ML' },
  { name: 'PyTorch', category: 'Data & ML' },
  { name: 'UI Design', category: 'Design' },
  { name: 'UX Research', category: 'Design' },
  { name: 'Design Systems', category: 'Design' },
  { name: 'Prototyping', category: 'Design' },
  { name: 'Product Strategy', category: 'Product' },
  { name: 'Roadmapping', category: 'Product' },
  { name: 'User Interviews', category: 'Product' },
  { name: 'Public Speaking', category: 'Soft Skills' },
  { name: 'Technical Writing', category: 'Soft Skills' },
  { name: 'Mentoring', category: 'Soft Skills' },
];

export const relatedSkills = [
  ['JavaScript', 'TypeScript'],
  ['Python', 'Machine Learning'],
  ['Python', 'Data Engineering'],
  ['Python', 'PyTorch'],
  ['Machine Learning', 'PyTorch'],
  ['Machine Learning', 'Data Engineering'],
  ['Data Engineering', 'SQL'],
  ['AWS', 'Kubernetes'],
  ['AWS', 'Terraform'],
  ['Kubernetes', 'Docker'],
  ['Docker', 'Terraform'],
  ['Go', 'Kubernetes'],
  ['Rust', 'Go'],
  ['Java', 'Go'],
  ['UI Design', 'Design Systems'],
  ['UI Design', 'Prototyping'],
  ['UX Research', 'User Interviews'],
  ['Design Systems', 'Prototyping'],
  ['Product Strategy', 'Roadmapping'],
  ['Roadmapping', 'User Interviews'],
  ['Technical Writing', 'Public Speaking'],
  ['Mentoring', 'Public Speaking'],
];

const s = (name, level, years) => ({ name, level, years });

// managerId: null for the CEO. Every other employee reports to someone.
export const employees = [
  { id: 'renata-silva', name: 'Renata Silva', title: 'CEO', department: 'Executive', email: 'renata.silva@northwindlabs.io', managerId: null, skills: [s('Public Speaking', 5, 12), s('Product Strategy', 4, 9)] },

  // Engineering
  { id: 'marcus-chen', name: 'Marcus Chen', title: 'VP of Engineering', department: 'Engineering', email: 'marcus.chen@northwindlabs.io', managerId: 'renata-silva', skills: [s('JavaScript', 5, 10), s('AWS', 4, 6), s('Mentoring', 4, 8)] },
  { id: 'aisha-bello', name: 'Aisha Bello', title: 'Senior Backend Engineer', department: 'Engineering', email: 'aisha.bello@northwindlabs.io', managerId: 'marcus-chen', skills: [s('JavaScript', 5, 6), s('TypeScript', 4, 4), s('AWS', 3, 2)] },
  { id: 'tom-novak', name: 'Tom Novak', title: 'Frontend Engineer', department: 'Engineering', email: 'tom.novak@northwindlabs.io', managerId: 'marcus-chen', skills: [s('JavaScript', 4, 3), s('TypeScript', 4, 3), s('UI Design', 2, 1)] },
  { id: 'yuki-tanaka', name: 'Yuki Tanaka', title: 'Backend Engineer', department: 'Engineering', email: 'yuki.tanaka@northwindlabs.io', managerId: 'marcus-chen', skills: [s('Go', 4, 3), s('Python', 3, 2), s('Kubernetes', 3, 2)] },
  { id: 'carlos-mendez', name: 'Carlos Mendez', title: 'Staff Engineer', department: 'Engineering', email: 'carlos.mendez@northwindlabs.io', managerId: 'marcus-chen', skills: [s('Rust', 5, 5), s('Go', 4, 4), s('AWS', 4, 3)] },
  { id: 'fatima-al-sayed', name: 'Fatima Al-Sayed', title: 'Full-Stack Engineer', department: 'Engineering', email: 'fatima.alsayed@northwindlabs.io', managerId: 'marcus-chen', skills: [s('JavaScript', 3, 2), s('Python', 3, 2), s('SQL', 3, 2)] },
  { id: 'ben-osei', name: 'Ben Osei', title: 'Backend Engineer', department: 'Engineering', email: 'ben.osei@northwindlabs.io', managerId: 'marcus-chen', skills: [s('Java', 4, 4), s('SQL', 3, 3), s('AWS', 2, 1)] },
  { id: 'hana-kobayashi', name: 'Hana Kobayashi', title: 'Frontend Engineer', department: 'Engineering', email: 'hana.kobayashi@northwindlabs.io', managerId: 'marcus-chen', skills: [s('TypeScript', 5, 4), s('JavaScript', 5, 5), s('Design Systems', 2, 1)] },
  { id: 'nina-petrova', name: 'Nina Petrova', title: 'Software Engineer', department: 'Engineering', email: 'nina.petrova@northwindlabs.io', managerId: 'marcus-chen', skills: [s('Python', 4, 3), s('Machine Learning', 2, 1), s('SQL', 3, 2)] },
  { id: 'liam-oconnor', name: "Liam O'Connor", title: 'Junior Engineer', department: 'Engineering', email: 'liam.oconnor@northwindlabs.io', managerId: 'marcus-chen', skills: [s('JavaScript', 2, 1), s('Python', 2, 1)] },

  // Platform & Cloud
  { id: 'priya-nair', name: 'Priya Nair', title: 'Head of Platform & Cloud', department: 'Platform & Cloud', email: 'priya.nair@northwindlabs.io', managerId: 'renata-silva', skills: [s('Kubernetes', 5, 6), s('AWS', 5, 7), s('Terraform', 4, 5)] },
  { id: 'jorge-ramirez', name: 'Jorge Ramirez', title: 'DevOps Engineer', department: 'Platform & Cloud', email: 'jorge.ramirez@northwindlabs.io', managerId: 'priya-nair', skills: [s('Terraform', 5, 4), s('AWS', 4, 4), s('Docker', 4, 4)] },
  { id: 'wei-zhang', name: 'Wei Zhang', title: 'Site Reliability Engineer', department: 'Platform & Cloud', email: 'wei.zhang@northwindlabs.io', managerId: 'priya-nair', skills: [s('Kubernetes', 4, 3), s('Docker', 4, 3), s('Go', 3, 2)] },
  { id: 'sofia-rossi', name: 'Sofia Rossi', title: 'Cloud Engineer', department: 'Platform & Cloud', email: 'sofia.rossi@northwindlabs.io', managerId: 'priya-nair', skills: [s('AWS', 4, 3), s('Terraform', 3, 2), s('Kubernetes', 3, 2)] },
  { id: 'ahmed-farouk', name: 'Ahmed Farouk', title: 'Platform Engineer', department: 'Platform & Cloud', email: 'ahmed.farouk@northwindlabs.io', managerId: 'priya-nair', skills: [s('Docker', 4, 3), s('Kubernetes', 4, 3), s('Rust', 2, 1)] },
  { id: 'ingrid-larsen', name: 'Ingrid Larsen', title: 'DevOps Engineer', department: 'Platform & Cloud', email: 'ingrid.larsen@northwindlabs.io', managerId: 'priya-nair', skills: [s('AWS', 3, 2), s('Terraform', 3, 2), s('Public Speaking', 2, 1)] },

  // Data & ML
  { id: 'daniel-ok', name: 'Daniel Ok', title: 'Head of Data & ML', department: 'Data & ML', email: 'daniel.ok@northwindlabs.io', managerId: 'renata-silva', skills: [s('Machine Learning', 5, 7), s('PyTorch', 5, 6), s('Python', 5, 8)] },
  { id: 'meera-iyer', name: 'Meera Iyer', title: 'ML Engineer', department: 'Data & ML', email: 'meera.iyer@northwindlabs.io', managerId: 'daniel-ok', skills: [s('PyTorch', 5, 4), s('Machine Learning', 4, 4), s('Python', 4, 4)] },
  { id: 'chidi-eze', name: 'Chidi Eze', title: 'Data Engineer', department: 'Data & ML', email: 'chidi.eze@northwindlabs.io', managerId: 'daniel-ok', skills: [s('Data Engineering', 5, 5), s('SQL', 5, 5), s('Python', 4, 4)] },
  { id: 'elena-popescu', name: 'Elena Popescu', title: 'Data Scientist', department: 'Data & ML', email: 'elena.popescu@northwindlabs.io', managerId: 'daniel-ok', skills: [s('Machine Learning', 4, 3), s('SQL', 4, 3), s('Python', 4, 3)] },
  { id: 'ravi-shankar', name: 'Ravi Shankar', title: 'Data Engineer', department: 'Data & ML', email: 'ravi.shankar@northwindlabs.io', managerId: 'daniel-ok', skills: [s('Data Engineering', 4, 3), s('SQL', 4, 3), s('AWS', 2, 1)] },
  { id: 'julia-kim', name: 'Julia Kim', title: 'ML Engineer', department: 'Data & ML', email: 'julia.kim@northwindlabs.io', managerId: 'daniel-ok', skills: [s('Machine Learning', 3, 2), s('PyTorch', 3, 2), s('Technical Writing', 2, 1)] },

  // Design
  { id: 'lena-fischer', name: 'Lena Fischer', title: 'Head of Design', department: 'Design', email: 'lena.fischer@northwindlabs.io', managerId: 'renata-silva', skills: [s('Design Systems', 5, 7), s('UI Design', 5, 8), s('Prototyping', 4, 5)] },
  { id: 'marco-bianchi', name: 'Marco Bianchi', title: 'Product Designer', department: 'Design', email: 'marco.bianchi@northwindlabs.io', managerId: 'lena-fischer', skills: [s('UI Design', 4, 4), s('Prototyping', 4, 4), s('Design Systems', 3, 3)] },
  { id: 'amara-nwosu', name: 'Amara Nwosu', title: 'UX Researcher', department: 'Design', email: 'amara.nwosu@northwindlabs.io', managerId: 'lena-fischer', skills: [s('UX Research', 5, 5), s('User Interviews', 5, 5), s('Technical Writing', 2, 1)] },
  { id: 'sven-andersson', name: 'Sven Andersson', title: 'Product Designer', department: 'Design', email: 'sven.andersson@northwindlabs.io', managerId: 'lena-fischer', skills: [s('UI Design', 4, 3), s('Prototyping', 3, 2), s('Public Speaking', 2, 1)] },
  { id: 'rina-sato', name: 'Rina Sato', title: 'Design Systems Lead', department: 'Design', email: 'rina.sato@northwindlabs.io', managerId: 'lena-fischer', skills: [s('Design Systems', 5, 4), s('UI Design', 4, 4), s('Prototyping', 3, 3)] },
  { id: 'oscar-dubois', name: 'Oscar Dubois', title: 'UX Researcher', department: 'Design', email: 'oscar.dubois@northwindlabs.io', managerId: 'lena-fischer', skills: [s('UX Research', 4, 3), s('User Interviews', 4, 3), s('Roadmapping', 2, 1)] },

  // Product
  { id: 'omar-haddad', name: 'Omar Haddad', title: 'Head of Product', department: 'Product', email: 'omar.haddad@northwindlabs.io', managerId: 'renata-silva', skills: [s('Product Strategy', 5, 6), s('Roadmapping', 5, 6), s('Public Speaking', 4, 5)] },
  { id: 'grace-lin', name: 'Grace Lin', title: 'Product Manager', department: 'Product', email: 'grace.lin@northwindlabs.io', managerId: 'omar-haddad', skills: [s('Roadmapping', 4, 3), s('User Interviews', 4, 3), s('Product Strategy', 3, 2)] },
  { id: 'diego-fernandez', name: 'Diego Fernandez', title: 'Product Manager', department: 'Product', email: 'diego.fernandez@northwindlabs.io', managerId: 'omar-haddad', skills: [s('Product Strategy', 4, 3), s('Roadmapping', 3, 2), s('Technical Writing', 2, 1)] },
  { id: 'aditi-verma', name: 'Aditi Verma', title: 'Associate PM', department: 'Product', email: 'aditi.verma@northwindlabs.io', managerId: 'omar-haddad', skills: [s('Roadmapping', 2, 1), s('User Interviews', 2, 1)] },

  // Customer Success
  { id: 'grace-okafor', name: 'Grace Okafor', title: 'Head of Customer Success', department: 'Customer Success', email: 'grace.okafor@northwindlabs.io', managerId: 'renata-silva', skills: [s('Mentoring', 5, 7), s('Public Speaking', 4, 5), s('Technical Writing', 3, 3)] },
  { id: 'noah-kim', name: 'Noah Kim', title: 'Customer Success Manager', department: 'Customer Success', email: 'noah.kim@northwindlabs.io', managerId: 'grace-okafor', skills: [s('Mentoring', 4, 3), s('Public Speaking', 3, 2), s('User Interviews', 2, 1)] },
  { id: 'layla-hassan', name: 'Layla Hassan', title: 'Customer Success Lead', department: 'Customer Success', email: 'layla.hassan@northwindlabs.io', managerId: 'grace-okafor', skills: [s('Technical Writing', 4, 3), s('Mentoring', 3, 2), s('User Interviews', 2, 1)] },
  { id: 'peter-novak', name: 'Peter Novak', title: 'Customer Success Rep', department: 'Customer Success', email: 'peter.novak@northwindlabs.io', managerId: 'grace-okafor', skills: [s('Public Speaking', 2, 1), s('Mentoring', 2, 1)] },
];

// Each project lists the skills the work requires and the current team.
// Some required skills are deliberately NOT held by anyone on the team -
// that's what powers the "who could help close this gap" suggestions.
export const projects = [
  {
    id: 'atlas',
    name: 'Atlas',
    description: 'Migrate the core platform onto Kubernetes with fully codified infrastructure.',
    status: 'Active',
    requiredSkills: ['Kubernetes', 'AWS', 'Terraform', 'Rust'],
    team: [
      { employeeId: 'priya-nair', role: 'Lead' },
      { employeeId: 'jorge-ramirez', role: 'DevOps' },
      { employeeId: 'wei-zhang', role: 'SRE' },
      { employeeId: 'yuki-tanaka', role: 'Engineering liaison' },
    ],
  },
  {
    id: 'nimbus',
    name: 'Nimbus',
    description: 'Real-time feature store and model-serving platform for the ML team.',
    status: 'Active',
    requiredSkills: ['Machine Learning', 'PyTorch', 'Data Engineering', 'Go'],
    team: [
      { employeeId: 'daniel-ok', role: 'Lead' },
      { employeeId: 'meera-iyer', role: 'ML Engineer' },
      { employeeId: 'chidi-eze', role: 'Data Engineer' },
      { employeeId: 'nina-petrova', role: 'Engineering liaison' },
    ],
  },
  {
    id: 'prism',
    name: 'Prism',
    description: 'Company-wide design system overhaul with a new component library and docs site.',
    status: 'Completed',
    requiredSkills: ['Design Systems', 'UI Design', 'Prototyping', 'Technical Writing'],
    team: [
      { employeeId: 'lena-fischer', role: 'Lead' },
      { employeeId: 'rina-sato', role: 'Design Systems' },
      { employeeId: 'marco-bianchi', role: 'Product Designer' },
      { employeeId: 'sven-andersson', role: 'Product Designer' },
    ],
  },
  {
    id: 'voyager',
    name: 'Voyager',
    description: 'Deep-dive research into the first 30 days of the customer onboarding journey.',
    status: 'Active',
    requiredSkills: ['UX Research', 'User Interviews', 'Roadmapping', 'Public Speaking'],
    team: [
      { employeeId: 'amara-nwosu', role: 'Lead' },
      { employeeId: 'oscar-dubois', role: 'UX Researcher' },
      { employeeId: 'grace-lin', role: 'Product Manager' },
      { employeeId: 'aditi-verma', role: 'Associate PM' },
    ],
  },
  {
    id: 'helios',
    name: 'Helios',
    description: 'Modernize the batch data pipelines onto a streaming, containerized architecture.',
    status: 'Active',
    requiredSkills: ['Data Engineering', 'SQL', 'AWS', 'Kubernetes'],
    team: [
      { employeeId: 'chidi-eze', role: 'Lead' },
      { employeeId: 'ravi-shankar', role: 'Data Engineer' },
      { employeeId: 'ben-osei', role: 'Backend Engineer' },
      { employeeId: 'sofia-rossi', role: 'Cloud Engineer' },
    ],
  },
  {
    id: 'beacon',
    name: 'Beacon',
    description: 'Public developer API plus documentation and launch webinar.',
    status: 'Planned',
    requiredSkills: ['TypeScript', 'JavaScript', 'Technical Writing', 'Public Speaking'],
    team: [
      { employeeId: 'hana-kobayashi', role: 'Lead' },
      { employeeId: 'tom-novak', role: 'Frontend Engineer' },
      { employeeId: 'liam-oconnor', role: 'Engineer' },
    ],
  },
  {
    id: 'northstar',
    name: 'Northstar',
    description: 'Enterprise sales enablement: pricing strategy, roadmap, and account playbooks.',
    status: 'Active',
    requiredSkills: ['Product Strategy', 'Roadmapping', 'Mentoring', 'Data Engineering'],
    team: [
      { employeeId: 'omar-haddad', role: 'Lead' },
      { employeeId: 'diego-fernandez', role: 'Product Manager' },
      { employeeId: 'noah-kim', role: 'Customer Success' },
      { employeeId: 'layla-hassan', role: 'Customer Success' },
    ],
  },
  {
    id: 'ember',
    name: 'Ember',
    description: 'Internal ML tooling to help every team ship models faster, with a mentorship track.',
    status: 'Active',
    requiredSkills: ['PyTorch', 'Machine Learning', 'Technical Writing', 'Mentoring'],
    team: [
      { employeeId: 'julia-kim', role: 'Lead' },
      { employeeId: 'elena-popescu', role: 'Data Scientist' },
      { employeeId: 'meera-iyer', role: 'ML Engineer' },
    ],
  },
];
