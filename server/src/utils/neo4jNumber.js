import neo4j from 'neo4j-driver';

/** Converts a Neo4j Integer (or plain number/null) into a normal JS number. */
export function toNum(value) {
  if (value === null || value === undefined) return null;
  if (neo4j.isInt(value)) return value.toNumber();
  return value;
}
