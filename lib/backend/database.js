import pg from "pg";
let database;
async function connection() {
  if (!database)
    database = (async () => {
      if (process.env.DATABASE_URL) {
        const pool = new pg.Pool({
          connectionString: process.env.DATABASE_URL,
          max: 3,
          connectionTimeoutMillis: 10000,
          idleTimeoutMillis: 30000,
          statement_timeout: 10000,
        });
        pool.on("error", () =>
          console.error("Idle database connection closed"),
        );
        return { pool };
      }
      if (!process.env.LOCAL_PG_DIR)
        throw new Error("DATABASE_URL is required");
      const { PGlite } = await import("@electric-sql/pglite");
      return { embedded: new PGlite(process.env.LOCAL_PG_DIR) };
    })().catch((error) => {
      database = undefined;
      throw error;
    });
  return database;
}
export async function query(sql, params = []) {
  const { pool, embedded } = await connection();
  return (pool || embedded).query(sql, params);
}
export async function transaction(work) {
  const { pool, embedded } = await connection();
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
