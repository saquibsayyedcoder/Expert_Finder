import { Router } from 'express';
import { runQuery } from '../db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { toNum } from '../utils/neo4jNumber.js';

const router = Router();

// GET /api/projects
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const records = await runQuery(
      `MATCH (p:Project)
       OPTIONAL MATCH (e:Employee)-[:WORKED_ON]->(p)
       RETURN p { .id, .name, .description, .status } AS project, count(DISTINCT e) AS teamSize
       ORDER BY p.name`
    );
    res.json(records.map((r) => ({ ...r.get('project'), teamSize: toNum(r.get('teamSize')) })));
  })
);

// GET /api/projects/:id -> required skills, current team, and per-skill coverage
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const base = await runQuery(
      `MATCH (p:Project {id: $id})
       OPTIONAL MATCH (p)-[:REQUIRES_SKILL]->(rs:Skill)
       OPTIONAL MATCH (member:Employee)-[w:WORKED_ON]->(p)
       RETURN p { .id, .name, .description, .status } AS project,
              collect(DISTINCT rs.name) AS required,
              collect(DISTINCT { id: member.id, name: member.name, title: member.title, role: w.role }) AS team`,
      { id }
    );

    if (!base.length || !base[0].get('project')) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const project = base[0].get('project');
    const required = base[0].get('required').filter(Boolean);
    const team = base[0].get('team').filter((t) => t.id);

    const coverage = await runQuery(
      `UNWIND $required AS reqSkill
       MATCH (p:Project {id: $id})<-[:WORKED_ON]-(member:Employee)
       OPTIONAL MATCH (member)-[hs:HAS_SKILL]->(:Skill {name: reqSkill})
       WITH reqSkill, collect(DISTINCT CASE WHEN hs IS NOT NULL THEN member.name END) AS coveredBy
       RETURN reqSkill AS skill, [n IN coveredBy WHERE n IS NOT NULL] AS coveredBy`,
      { id, required }
    );

    const coverageMap = coverage.map((r) => ({
      skill: r.get('skill'),
      coveredBy: r.get('coveredBy'),
      covered: r.get('coveredBy').length > 0,
    }));

    const gaps = coverageMap.filter((c) => !c.covered).map((c) => c.skill);

    // For every uncovered skill, find the nearest company-wide expert,
    // measured in collaboration hops from the current team - a
    // "who's the closest person who can help" query that combines
    // relationship-property filtering with shortest-path distance.
    let suggestions = [];
    if (gaps.length && team.length) {
      const sugg = await runQuery(
        `UNWIND $gaps AS gapSkill
         MATCH (expert:Employee)-[hs:HAS_SKILL]->(:Skill {name: gapSkill})
         WHERE NOT expert.id IN $teamIds
         MATCH (member:Employee) WHERE member.id IN $teamIds
         MATCH path = shortestPath((member)-[:COLLABORATED_WITH*1..5]-(expert))
         WITH gapSkill, expert, hs, min(length(path)) AS hops
         RETURN gapSkill, expert { .id, .name, .title } AS expert, hs.level AS level, hops
         ORDER BY gapSkill, hops ASC, level DESC`,
        { gaps, teamIds: team.map((t) => t.id) }
      );

      const bestPerSkill = new Map();
      for (const r of sugg) {
        const skill = r.get('gapSkill');
        if (!bestPerSkill.has(skill)) {
          bestPerSkill.set(skill, {
            skill,
            expert: r.get('expert'),
            level: toNum(r.get('level')),
            hops: toNum(r.get('hops')),
          });
        }
      }
      suggestions = [...bestPerSkill.values()];
    }

    res.json({ ...project, team, requiredSkills: required, coverage: coverageMap, gaps, suggestions });
  })
);

export default router;
