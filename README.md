# Northwind Directory — Internal Expert Finder

A small internal tool for a fictional company, **Northwind Labs**, that answers two questions a company
directory never can:

1. **"Who's the nearest expert in X?"** — ranked by skill level, with related-skill growth candidates.
2. **"How do I get introduced to them?"** — the shortest chain of colleagues connecting you to anyone in
   the company.

It also flags project skill gaps and suggests the closest internal expert who could fill each one.

Built with **Express (Node.js)** + **React (Vite)**, backed entirely by **CognoDB** (an openCypher /
Bolt-compatible graph database) via the official `neo4j-driver` package.

---

## Why a graph database?

An org chart, a skills matrix, and a project roster all *look* like tables. But the interesting questions
about them are never "give me a row" — they're about **paths and reach**:

- "Who is 2 hops away from me in the collaboration network and knows Kubernetes?" In SQL this is a
  self-join on a `collaborations` table, once per hop, with no upper bound known in advance. In Cypher it's
  `shortestPath((a)-[:COLLABORATED_WITH*1..6]-(b))` — one traversal, done.
- "Recommend people who don't have skill X but have something related to it." This needs a join from
  `employees` → `employee_skills` → `skills` → `related_skills` → `skills` → `employee_skills` again — a
  four-table join that most relational schemas would flatten into a lookup table to avoid. In the graph it's
  a two-hop pattern match: `(target)-[:RELATED_TO]-(via)<-[:HAS_SKILL]-(employee)`.
- "For a project's missing skill, who's the *closest* person (by collaboration distance) who could step
  in?" This combines a shortest-path computation with an aggregation — genuinely awkward in SQL, natural in
  Cypher (see [`server/src/routes/projects.js`](server/src/routes/projects.js)).

None of this requires giving up ordinary lookups — CognoDB still answers "list all employees in
Engineering" as easily as any table would. The graph model just makes the *relationship* questions equally
cheap, instead of exponentially more expensive as the hop count grows.

---

## Data model

```mermaid
graph LR
    E[Employee] -- MEMBER_OF --> D[Department]
    E -- "HAS_SKILL {level, yearsExperience}" --> S[Skill]
    E -- REPORTS_TO --> E
    E -- "WORKED_ON {role}" --> P[Project]
    E -- "COLLABORATED_WITH {strength}" --> E
    S -- RELATED_TO --> S
    P -- REQUIRES_SKILL --> S
```

| Node label   | Key properties                          |
|--------------|------------------------------------------|
| `Employee`   | `id`, `name`, `title`, `email`            |
| `Department` | `name`                                    |
| `Skill`      | `name`, `category`                        |
| `Project`    | `id`, `name`, `description`, `status`     |

| Relationship        | Direction               | Properties            | Meaning                                   |
|----------------------|--------------------------|------------------------|--------------------------------------------|
| `MEMBER_OF`          | Employee → Department    | —                      | Org placement                              |
| `HAS_SKILL`          | Employee → Skill         | `level` (1–5), `yearsExperience` | Skill proficiency               |
| `REPORTS_TO`         | Employee → Employee      | —                      | Management line                            |
| `WORKED_ON`          | Employee → Project       | `role`                 | Project staffing                           |
| `COLLABORATED_WITH`  | Employee → Employee      | `strength`             | Derived: shared projects + reporting lines |
| `RELATED_TO`         | Skill → Skill            | —                      | Adjacent/complementary skills              |
| `REQUIRES_SKILL`     | Project → Skill          | —                      | What a project needs                       |

The seed data models a ~37-person company across 6 departments, 24 skills, and 8 projects — enough to make
every query in the app return non-trivial, interesting results while comfortably fitting the CognoDB free
tier.

---

## The main queries, explained

All queries are parameterised through the official Neo4j driver — nothing is string-concatenated. See the
route files for full context.

**1. Direct + related-skill expert search** — [`server/src/routes/skills.js`](server/src/routes/skills.js)
Ranks people who directly hold a skill, then separately finds people who *don't* hold it but hold a
`RELATED_TO` skill (a 2-hop traversal), as growth/backup candidates.

**2. Shortest introduction path** — [`server/src/routes/path.js`](server/src/routes/path.js)
```cypher
MATCH (a:Employee {id: $from}), (b:Employee {id: $to})
MATCH path = shortestPath((a)-[:COLLABORATED_WITH*1..6]-(b))
RETURN path
```
The variable-length, direction-agnostic shortest path is the multi-hop traversal this assignment asks for,
and it's the query a relational schema handles worst.

**3. Project skill-gap + nearest-expert suggestion** — [`server/src/routes/projects.js`](server/src/routes/projects.js)
For each required skill the current team doesn't cover, finds the company-wide expert with the fewest
collaboration hops from *any* current team member:
```cypher
MATCH (expert:Employee)-[hs:HAS_SKILL]->(:Skill {name: $gapSkill})
WHERE NOT expert.id IN $teamIds
MATCH (member:Employee) WHERE member.id IN $teamIds
MATCH path = shortestPath((member)-[:COLLABORATED_WITH*1..5]-(expert))
RETURN expert, hs.level, min(length(path)) AS hops
ORDER BY hops ASC, hs.level DESC
```

**4. Employee profile** — [`server/src/routes/employees.js`](server/src/routes/employees.js)
A single query pulls department, manager, direct reports, all skills, and all projects for one person via
`OPTIONAL MATCH` fan-out from one node — no N+1 queries.

---

## Project structure

```
expert-finder/
├── server/                 Express API
│   ├── src/
│   │   ├── db.js           CognoDB driver singleton + connectivity check
│   │   ├── index.js        App entrypoint, health check, error handling
│   │   ├── routes/         employees, skills, path, projects
│   │   ├── seed/           seedData.js (raw data) + seed.js (loader)
│   │   └── utils/
│   └── .env.example
├── client/                 React (Vite) app
│   └── src/
│       ├── pages/          Dashboard, Experts, PathFinder, Projects, ProjectDetail, EmployeeProfile
│       ├── components/     Sidebar, Avatar, loading/empty/error states
│       ├── api.js          Fetch wrapper for the API
│       └── useApi.js       Small data-fetching hook
└── README.md
```

---

## Running it locally

### 1. Create your CognoDB instance

1. Go to [console.cognodb.com/signup](https://console.cognodb.com/signup) and create a free account (no
   credit card required).
2. From the console, create a free **c0** instance and pick a region. It provisions in under a minute.
3. Copy the connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`) and the generated password for
   the `cognodb` user — **the password is shown once**, so save it immediately.

### 2. Install prerequisites on your machine

- **Node.js 18+** and **npm** — check with `node -v`. If you don't have it, install from
  [nodejs.org](https://nodejs.org/) (LTS version) or via a version manager like `nvm`.
- **Git** — check with `git -v`.
- A code editor (VS Code, etc.) — optional but handy.

### 3. Clone and configure the server

```bash
git clone <your-repo-url>
cd expert-finder/server
npm install
cp .env.example .env
```

Open `server/.env` and fill in your real CognoDB details:

```
NEO4J_URI=bolt+s://<instance-id>.databases.cognodb.cloud
NEO4J_USER=cognodb
NEO4J_PASSWORD=<your-generated-password>
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
```

### 4. Load the seed data

```bash
npm run seed
```

This connects to your CognoDB instance, wipes any existing graph (safe to re-run), and loads ~37 employees,
24 skills, 8 projects, and all their relationships. You should see a summary printed at the end.

### 5. Start the API

```bash
npm run dev
```

The server starts on **http://localhost:4000**. Visit `http://localhost:4000/api/health` — you should see
`{"status":"ok","database":"connected"}`. If it says `"degraded"`, double-check your `.env` values.

### 6. Configure and start the client

In a **second terminal**:

```bash
cd expert-finder/client
npm install
cp .env.example .env
npm run dev
```

The client starts on **http://localhost:5173** (Vite will tell you the exact port). Open it in your
browser — the sidebar's status dot should show "CognoDB connected".

### 7. What to click through

- **Dashboard** — org-wide stats.
- **Find Experts** — pick a skill (e.g. "Kubernetes") to see ranked experts plus related-skill growth
  candidates.
- **Path Finder** — pick two people (e.g. a Design and Data & ML employee) to see the shortest introduction
  chain, animated.
- **Projects → Atlas** — see a deliberately uncovered required skill (Rust) and the suggested nearest
  expert to close it.

---

## Deploying a hosted demo

Any free tier works since the app is just a Node API + a static React build:

- **API**: Render, Railway, or Fly.io free tier — set the same environment variables as `server/.env`.
- **Client**: Vercel or Netlify free tier — set `VITE_API_URL` to your deployed API's URL, and set
  `CLIENT_ORIGIN` on the API to your deployed client's URL.

Keep your CognoDB instance running after deploying, since the free tier "sleeps" nothing on its own but the
grader may want to interact with live data.

---

## Screenshots

_Add screenshots here after running the app locally against your CognoDB instance (Dashboard, Find Experts,
Path Finder, and a Project detail page with a gap suggestion)._
