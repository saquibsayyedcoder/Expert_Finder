import { Router } from 'express';
import { runQuery } from '../db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { toNum } from '../utils/neo4jNumber.js';

const router = Router();

// GET /api/skills -> every skill with how many people hold it
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const records = await runQuery(
      `MATCH (s:Skill)
       OPTIONAL MATCH (e:Employee)-[:HAS_SKILL]->(s)
       RETURN s { .name, .category } AS skill, count(e) AS expertCount
       ORDER BY s.category, s.name`
    );
    res.json(
      records.map((r) => ({ ...r.get('skill'), expertCount: toNum(r.get('expertCount')) }))
    );
  })
);

// GET /api/skills/:name/experts?department=&minLevel=
// Two queries in one response:
//  1) direct experts - people who HAS_SKILL the requested skill
//  2) "growth candidates" - people who don't have the skill directly but hold
//     a RELATED_TO skill (a 2-hop traversal that would need a self-join plus a
//     recursive/adjacency lookup table in a relational schema).
router.get(
  '/:name/experts',
  asyncHandler(async (req, res) => {
    const { name } = req.params;
    const department = (req.query.department || '').trim();
    const minLevel = Number(req.query.minLevel || 1);

    const direct = await runQuery(
      `MATCH (e:Employee)-[hs:HAS_SKILL]->(s:Skill {name: $name})
       MATCH (e)-[:MEMBER_OF]->(d:Department)
       WHERE ($department = '' OR d.name = $department) AND hs.level >= $minLevel
       RETURN e { .id, .name, .title } AS employee, d.name AS department,
              hs.level AS level, hs.yearsExperience AS years
       ORDER BY hs.level DESC, hs.yearsExperience DESC`,
      { name, department, minLevel }
    );

    const related = await runQuery(
      `MATCH (target:Skill {name: $name})-[:RELATED_TO]-(via:Skill)<-[hs:HAS_SKILL]-(e:Employee)
       WHERE NOT (e)-[:HAS_SKILL]->(target)
       MATCH (e)-[:MEMBER_OF]->(d:Department)
       WHERE ($department = '' OR d.name = $department)
       RETURN e { .id, .name, .title } AS employee, d.name AS department,
              collect(DISTINCT via.name) AS viaSkills, max(hs.level) AS bestRelatedLevel
       ORDER BY bestRelatedLevel DESC
       LIMIT 8`,
      { name, department }
    );

    res.json({
      skill: name,
      directExperts: direct.map((r) => ({
        ...r.get('employee'),
        department: r.get('department'),
        level: toNum(r.get('level')),
        years: toNum(r.get('years')),
      })),
      growthCandidates: related.map((r) => ({
        ...r.get('employee'),
        department: r.get('department'),
        viaSkills: r.get('viaSkills'),
        bestRelatedLevel: toNum(r.get('bestRelatedLevel')),
      })),
    });
  })
);

export default router;
