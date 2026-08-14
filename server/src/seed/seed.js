import 'dotenv/config';
import { getDriver, closeDriver, verifyConnectivity } from '../db.js';
import { departments, skills, relatedSkills, employees, projects } from './seedData.js';

async function run() {
  console.log('Connecting to CognoDB...');
  await verifyConnectivity();
  console.log('Connected. Seeding data (this replaces any existing graph)...\n');

  const session = getDriver().session();
  try {
    await session.executeWrite(async (tx) => {
      // Start from a clean slate so the script is safely re-runnable.
      await tx.run('MATCH (n) DETACH DELETE n');

      await tx.run('CREATE CONSTRAINT employee_id IF NOT EXISTS FOR (e:Employee) REQUIRE e.id IS UNIQUE');
      await tx.run('CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE');
      await tx.run('CREATE CONSTRAINT project_id IF NOT EXISTS FOR (p:Project) REQUIRE p.id IS UNIQUE');
      await tx.run('CREATE CONSTRAINT department_name IF NOT EXISTS FOR (d:Department) REQUIRE d.name IS UNIQUE');

      await tx.run(
        `UNWIND $departments AS name CREATE (:Department {name: name})`,
        { departments }
      );

      await tx.run(`UNWIND $skills AS skill CREATE (:Skill {name: skill.name, category: skill.category})`, {
        skills,
      });

      await tx.run(
        `UNWIND $pairs AS pair
         MATCH (a:Skill {name: pair[0]}), (b:Skill {name: pair[1]})
         CREATE (a)-[:RELATED_TO]->(b)`,
        { pairs: relatedSkills }
      );

      await tx.run(
        `UNWIND $employees AS emp
         MATCH (d:Department {name: emp.department})
         CREATE (e:Employee {id: emp.id, name: emp.name, title: emp.title, email: emp.email})
         CREATE (e)-[:MEMBER_OF]->(d)`,
        { employees }
      );

      await tx.run(
        `UNWIND $employees AS emp
         MATCH (e:Employee {id: emp.id})
         UNWIND emp.skills AS sk
         MATCH (s:Skill {name: sk.name})
         CREATE (e)-[:HAS_SKILL {level: sk.level, yearsExperience: sk.years}]->(s)`,
        { employees }
      );

      const reportPairs = employees
        .filter((e) => e.managerId)
        .map((e) => ({ from: e.id, to: e.managerId }));
      await tx.run(
        `UNWIND $pairs AS pair
         MATCH (e:Employee {id: pair.from}), (m:Employee {id: pair.to})
         CREATE (e)-[:REPORTS_TO]->(m)`,
        { pairs: reportPairs }
      );

      await tx.run(
        `UNWIND $projects AS proj
         CREATE (p:Project {id: proj.id, name: proj.name, description: proj.description, status: proj.status})`,
        { projects }
      );

      await tx.run(
        `UNWIND $projects AS proj
         MATCH (p:Project {id: proj.id})
         UNWIND proj.requiredSkills AS skillName
         MATCH (s:Skill {name: skillName})
         CREATE (p)-[:REQUIRES_SKILL]->(s)`,
        { projects }
      );

      await tx.run(
        `UNWIND $projects AS proj
         MATCH (p:Project {id: proj.id})
         UNWIND proj.team AS member
         MATCH (e:Employee {id: member.employeeId})
         CREATE (e)-[:WORKED_ON {role: member.role}]->(p)`,
        { projects }
      );

      // Derive the professional collaboration graph:
      //  - every reporting-line pair collaborates (weight 3)
      //  - every pair of teammates on the same project collaborates,
      //    weighted by how many projects they've shared
      const strengthByPair = new Map();
      const bump = (idA, idB, amount) => {
        const key = [idA, idB].sort().join('::');
        strengthByPair.set(key, (strengthByPair.get(key) || 0) + amount);
      };

      for (const e of employees) {
        if (e.managerId) bump(e.id, e.managerId, 3);
      }
      for (const proj of projects) {
        const ids = proj.team.map((t) => t.employeeId);
        for (let i = 0; i < ids.length; i++) {
          for (let j = i + 1; j < ids.length; j++) {
            bump(ids[i], ids[j], 1);
          }
        }
      }

      const collabPairs = [...strengthByPair.entries()].map(([key, strength]) => {
        const [a, b] = key.split('::');
        return { a, b, strength };
      });

      await tx.run(
        `UNWIND $pairs AS pair
         MATCH (a:Employee {id: pair.a}), (b:Employee {id: pair.b})
         CREATE (a)-[:COLLABORATED_WITH {strength: pair.strength}]->(b)`,
        { pairs: collabPairs }
      );

      console.log(`Departments: ${departments.length}`);
      console.log(`Skills: ${skills.length} (+ ${relatedSkills.length} RELATED_TO edges)`);
      console.log(`Employees: ${employees.length}`);
      console.log(`Projects: ${projects.length}`);
      console.log(`Collaboration edges: ${collabPairs.length}`);
    });

    console.log('\nSeed complete.');
  } finally {
    await session.close();
    await closeDriver();
  }
}

run().catch((err) => {
  console.error('\nSeed failed:', err.message);
  process.exit(1);
});
