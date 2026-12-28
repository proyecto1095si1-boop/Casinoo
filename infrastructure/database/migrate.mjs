import { readFile } from 'node:fs/promises';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();
try {
  const sql = await readFile(new URL('./migrations/001_init.sql', import.meta.url), 'utf8');
  await client.query(sql);
  console.log('Database migration completed');
} finally {
  await client.end();
}
