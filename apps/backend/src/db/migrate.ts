import { readFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { env } from '../config/env';

const { Pool } = pg;

const pool = new Pool({
  host: env.postgres.host,
  port: env.postgres.port,
  database: env.postgres.database,
  user: env.postgres.user,
  password: env.postgres.password,
});

export async function runMigrations() {
  const migrationFiles = ['001_initial.sql', '002_outbox_events.sql', '003_result_schema.sql'];
  for (const migrationFile of migrationFiles) {
    const migrationPath = path.join(process.cwd(), 'src/db/migrations', migrationFile);
    const sql = await readFile(migrationPath, 'utf8');
    await pool.query(sql);
  }
  await pool.end();
  console.info('Migration completed');
}

if (process.argv[1]?.endsWith('migrate.ts')) {
  void runMigrations().catch(async (error) => {
    await pool.end();
    console.error(error);
    process.exitCode = 1;
  });
}
