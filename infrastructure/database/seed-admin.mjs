import bcrypt from 'bcryptjs';
import pg from 'pg';

const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD;
if (!email || !password || password.length < 12) {
  console.error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD with at least 12 characters are required');
  process.exit(1);
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 12);
const client = new pg.Client({ connectionString });
await client.connect();
try {
  await client.query('BEGIN');
  const user = await client.query(
    `INSERT INTO users (email, password_hash, role)
     VALUES ($1, $2, 'admin')
     ON CONFLICT (email) DO UPDATE SET role = 'admin'
     RETURNING id`,
    [email, passwordHash]
  );
  const userId = user.rows[0].id;
  const account = await client.query(
    `INSERT INTO credit_accounts (user_id, balance)
     VALUES ($1, 1000)
     ON CONFLICT (user_id) DO NOTHING
     RETURNING user_id`,
    [userId]
  );
  if (account.rowCount === 1) {
    await client.query(
      `INSERT INTO credit_ledger_entries
        (user_id, round_id, type, amount, balance_after, idempotency_key)
       VALUES ($1, NULL, 'INITIAL_GRANT', 1000, 1000, $2)`,
      [userId, `initial:${userId}`]
    );
  }
  await client.query('COMMIT');
  console.log('Admin seed completed');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.end();
}
