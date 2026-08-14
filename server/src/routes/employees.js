import { Router } from 'express';
import { runQuery } from '../db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { toNum } from '../utils/neo4jNumber.js';

const router = Router();

// GET /api/employees?search=&department=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = (req.query.search || '').trim();
    const department = (req.query.department || '').trim();

    const records = await runQuery(
      `MATCH (e:Employee)-[:MEMBER_OF]->(d:Department)
       WHERE ($search = '' OR toLower(e.name) CONTAINS toLower($search))
         AND ($department = '' OR d.name = $department)
       RETURN e { .id, .name, .title, .email, department: d.name } AS employee
       ORDER BY e.name`,
      { search, department }
    );

    res.json(records.map((r) => r.get('employee')));
  })
);

// GET /api/employees/departments -> distinct department names, for filters
router.get(
  '/meta/departments',
  asyncHandler(async (_req, res) => {
    const records = await runQuery(`MATCH (d:Department) RETURN d.name AS name ORDER BY d.name`);
    res.json(records.map((r) => r.get('name')));
  })
);
router.get('/test-db', asyncHandler(async (_req, res) => {
  const records = await runQuery(`
    MATCH (e:Employee)
    RETURN e.id AS id, e.name AS name
    LIMIT 10
  `);

  res.json(
    records.map((r) => ({
      id: r.get('id'),
      name: r.get('name'),
    }))
  );
}));

// GET /api/employees/:id -> full profile
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const records = await runQuery(
      `MATCH (e:Employee {id: $id})-[:MEMBER_OF]->(d:Department)
       OPTIONAL MATCH (e)-[:REPORTS_TO]->(mgr:Employee)
       OPTIONAL MATCH (rep:Employee)-[:REPORTS_TO]->(e)
       OPTIONAL MATCH (e)-[hs:HAS_SKILL]->(s:Skill)
       OPTIONAL MATCH (e)-[w:WORKED_ON]->(p:Project)
       RETURN e { .id, .name, .title, .email, department: d.name } AS employee,
              mgr { .id, .name, .title } AS manager,
              collect(DISTINCT rep { .id, .name, .title }) AS reports,
              collect(DISTINCT { name: s.name, category: s.category, level: hs.level, years: hs.yearsExperience }) AS skills,
              collect(DISTINCT { id: p.id, name: p.name, role: w.role, status: p.status }) AS projects`,
      { id }
    );

    if (!records.length) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const r = records[0];
    const skills = r
      .get('skills')
      .filter((s) => s.name)
      .map((s) => ({ ...s, level: toNum(s.level), years: toNum(s.years) }))
      .sort((a, b) => b.level - a.level);

    res.json({
      ...r.get('employee'),
      manager: r.get('manager'),
      reports: r.get('reports').filter((x) => x.id),
      skills,
      projects: r.get('projects').filter((x) => x.id),
    });
  })
);

export default router;
