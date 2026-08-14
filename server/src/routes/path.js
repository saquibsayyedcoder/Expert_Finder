import { Router } from 'express';
import { runQuery } from '../db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { toNum } from '../utils/neo4jNumber.js';

const router = Router();

// GET /api/path?from=<employeeId>&to=<employeeId>&maxHops=6
// Finds the shortest chain of professional collaborators connecting two
// employees. This is the kind of query a relational schema struggles with:
// it would require an unbounded recursive self-join over a "colleagues"
// table with no guarantee of termination or a clean shortest-path result.
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { from, to } = req.query;
    const maxHops = Math.min(Math.max(Number(req.query.maxHops || 6), 1), 8);

    if (!from || !to) {
      return res.status(400).json({ error: 'Both "from" and "to" employee ids are required.' });
    }

    if (from === to) {
      return res.json({ found: true, hops: 0, nodes: [], relationships: [] });
    }

    const records = await runQuery(
      `MATCH (a:Employee {id: $from}), (b:Employee {id: $to})
       MATCH path = shortestPath((a)-[:COLLABORATED_WITH*1..${maxHops}]-(b))
       RETURN path`,
      { from, to }
    );

    if (!records.length) {
      return res.json({ found: false, hops: null, nodes: [], relationships: [] });
    }

    const path = records[0].get('path');
    const nodes = path.segments.length
      ? [path.start, ...path.segments.map((seg) => seg.end)].map((n) => ({
          id: n.properties.id,
          name: n.properties.name,
          title: n.properties.title,
        }))
      : [
          { id: path.start.properties.id, name: path.start.properties.name, title: path.start.properties.title },
        ];

    const relationships = path.segments.map((seg) => ({
      type: seg.relationship.type,
      strength: toNum(seg.relationship.properties.strength ?? null),
    }));

    res.json({ found: true, hops: path.length, nodes, relationships });
  })
);

export default router;
