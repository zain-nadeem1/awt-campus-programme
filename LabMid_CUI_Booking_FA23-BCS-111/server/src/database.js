import pg from "pg";

let pool, embedded;
if (process.env.DATABASE_URL) {
  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
  });
  pool.on("error", () => console.error("Idle database connection closed"));
} else {
  if (process.env.NODE_ENV === "production" || process.env.RENDER)
    throw new Error("DATABASE_URL is required in production");
  const { PGlite } = await import("@electric-sql/pglite");
  embedded = new PGlite(process.env.LOCAL_PG_DIR || "./.campus-pg");
}

export function query(sql, params = []) {
  return (pool || embedded).query(sql, params);
}
export async function transaction(work) {
  if (embedded) return embedded.transaction(work);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const value = await work(client);
    await client.query("COMMIT");
    return value;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
export async function close() {
  if (pool) await pool.end();
  else await embedded.close();
}
