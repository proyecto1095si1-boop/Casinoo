import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import type { AuditEvent, GameRound } from '@premium/shared-types';
import { DatabaseService } from './database.service';
import { AdminGuard } from './session.guard';

interface CountRow {
  count: string;
}

interface RoundRow {
  id: string;
  user_id: string;
  game_id: string;
  bet_amount: string;
  payout: string;
  result: unknown;
  status: 'completed' | 'failed';
  created_at: Date;
}

interface AuditRow {
  id: string;
  actor_user_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: unknown;
  created_at: Date;
}

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  @Get('overview')
  async overview() {
    const pool = this.database.getPool();
    const [users, rounds, ledgerEntries, recentRounds, auditEvents] = await Promise.all([
      pool.query<CountRow>('SELECT count(*)::text AS count FROM users'),
      pool.query<CountRow>('SELECT count(*)::text AS count FROM game_rounds'),
      pool.query<CountRow>('SELECT count(*)::text AS count FROM credit_ledger_entries'),
      pool.query<RoundRow>('SELECT * FROM game_rounds ORDER BY created_at DESC LIMIT 10'),
      pool.query<AuditRow>('SELECT * FROM audit_events ORDER BY created_at DESC LIMIT 20')
    ]);
    const recent: GameRound[] = recentRounds.rows.map((row) => ({
      id: row.id,
      gameId: row.game_id,
      status: row.status,
      betAmount: Number(row.bet_amount),
      payout: Number(row.payout),
      result: row.result,
      createdAt: row.created_at.toISOString()
    }));
    const audit: AuditEvent[] = auditEvents.rows.map((row) => ({
      id: row.id,
      actorUserId: row.actor_user_id,
      action: row.action,
      targetType: row.target_type,
      targetId: row.target_id,
      metadata: row.metadata,
      createdAt: row.created_at.toISOString()
    }));
    return {
      users: Number(users.rows[0].count),
      rounds: Number(rounds.rows[0].count),
      ledgerEntries: Number(ledgerEntries.rows[0].count),
      recentRounds: recent,
      auditEvents: audit
    };
  }
}
