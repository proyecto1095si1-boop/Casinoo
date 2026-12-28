import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { PoolClient } from 'pg';
import type { PublicUser } from '@premium/shared-types';
import { CreditService } from '@premium/virtual-credits';
import { DatabaseService } from './database.service';

interface UserRow {
  id: string;
  email: string;
  role: 'player' | 'admin';
  created_at: Date;
}

interface UserWithPasswordRow extends UserRow {
  password_hash: string;
}

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

function mapUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    createdAt: row.created_at.toISOString()
  };
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  async register(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);
    const client = await this.database.connect();
    try {
      await client.query('BEGIN');
      const userResult = await client.query<UserRow>(
        `INSERT INTO users (email, password_hash)
         VALUES ($1, $2)
         RETURNING id, email, role, created_at`,
        [normalizedEmail, passwordHash]
      );
      const user = userResult.rows[0];
      const credits = new CreditService(this.database.getPool());
      await credits.createAccountWithInitialGrant(client, user.id);
      const session = await this.createSession(user, client);
      await client.query(
        `INSERT INTO audit_events (actor_user_id, action, target_type, target_id)
         VALUES ($1, 'player.registered', 'user', $2)`,
        [user.id, user.id]
      );
      await client.query('COMMIT');
      return session;
    } catch (error) {
      await client.query('ROLLBACK');
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    } finally {
      client.release();
    }
  }

  async login(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const client = await this.database.connect();
    try {
      const userResult = await client.query<UserWithPasswordRow>(
        'SELECT id, email, role, created_at, password_hash FROM users WHERE email = $1',
        [normalizedEmail]
      );
      const row = userResult.rows[0];
      if (!row || !(await bcrypt.compare(password, row.password_hash))) {
        throw new UnauthorizedException('Invalid email or password');
      }
      const user: UserRow = {
        id: row.id,
        email: row.email,
        role: row.role,
        created_at: row.created_at
      };
      const session = await this.createSession(user, client);
      await client.query(
        `INSERT INTO audit_events (actor_user_id, action, target_type, target_id)
         VALUES ($1, 'player.login', 'user', $2)`,
        [user.id, user.id]
      );
      return session;
    } finally {
      client.release();
    }
  }

  async validateToken(token: string): Promise<PublicUser | null> {
    const result = await this.database.getPool().query<UserRow>(
      `SELECT u.id, u.email, u.role, u.created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > now()`,
      [hashToken(token)]
    );
    return result.rowCount === 1 ? mapUser(result.rows[0]) : null;
  }

  async logout(token: string): Promise<void> {
    await this.database.getPool().query(
      'UPDATE sessions SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL',
      [hashToken(token)]
    );
  }

  private async createSession(user: UserRow, client: PoolClient) {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await client.query(
      `INSERT INTO sessions (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, hashToken(token), expiresAt]
    );
    return { user: mapUser(user), token };
  }
}
