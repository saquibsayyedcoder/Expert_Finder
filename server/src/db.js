import neo4j from 'neo4j-driver';
import 'dotenv/config';

const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USER;
const PASSWORD = process.env.NEO4J_PASSWORD;

let driver;

/**
 * Lazily creates a single shared driver instance. CognoDB speaks Bolt 5.x
 * and is fully compatible with the official Neo4j JavaScript driver, so no
 * custom SDK is needed - just point it at the bolt+s:// URI.
 */
export function getDriver() {
  if (!driver) {
    if (!URI || !USER || !PASSWORD) {
      throw new Error(
        'Missing NEO4J_URI, NEO4J_USER or NEO4J_PASSWORD environment variables. Copy server/.env.example to server/.env and fill in your CognoDB credentials.'
      );
    }
    driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD), {
      maxConnectionPoolSize: 20,
      connectionAcquisitionTimeout: 10_000,
    });
  }
  return driver;
}

export async function verifyConnectivity() {
  const d = getDriver();
  await d.verifyConnectivity();
}

/**
 * Runs a single parameterised Cypher statement and returns the raw records.
 * Every query in this codebase goes through here so parameters are always
 * bound by the driver - never string-concatenated into the query text.
 */
export async function runQuery(cypher, params = {}) {
  const session = getDriver().session();
  try {
    const result = await session.run(cypher, params);
    return result.records;
  } finally {
    await session.close();
  }
}

/** Runs several statements in one write transaction (used by the seed script). */
export async function runInTransaction(work) {
  const session = getDriver().session();
  try {
    return await session.executeWrite(work);
  } finally {
    await session.close();
  }
}

export async function closeDriver() {
  if (driver) {
    await driver.close();
    driver = undefined;
  }
}
