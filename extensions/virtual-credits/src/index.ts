import { Pool, type PoolClient } from 'pg';
import type {
  CreditBalance,
  GameRound,
  LedgerEntry,
  LedgerEntryType,
  SettledRound
} from '@premium/shared-types';

export const INITIAL_CREDITS = 1000;

export class CreditServiceError extends Error {
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = 'CreditServiceError';
  }
}

interface AccountRow {
  balance: string | number;
  currency: 'VIRTUAL';
  updated_at: Date;
}

interface RoundRow {
  id: string;
  user_id: string;
  game_id: string;
  bet_amount: string | number;
  payout: string | number;
  result: unknown;
  status: 'completed' | 'failed';
  created_at: Date;
}

interface LedgerRow {
  id: string;
  type: LedgerEntryType;
  amount: string | number;
  balance_after: string | number;
  idempotency_key: string;
  round_id: string | null;
  created_at: Date;
}

function mapBalance(userId: string, row: AccountRow): CreditBalance {
  return {
    userId,
    balance: Number(row.balance),
    currency: row.currency,
    updatedAt: row.updated_at.toISOString()
  };
}

function mapRound(row: RoundRow): GameRound {
  return {
    id: row.id,
    gameId: row.game_id,
    status: row.status,
    betAmount: Number(row.bet_amount),
    payout: Number(row.payout),
    result: row.result,
    createdAt: row.created_at.toISOString()
  };
}

function mapLedgerEntry(row: LedgerRow): LedgerEntry {
  return {
    id: row.id,
    type: row.type,
    amount: Number(row.amount),
    balanceAfter: Number(row.balance_after),
    idempotencyKey: row.idempotency_key,
    roundId: row.round_id,
    createdAt: row.created_at.toISOString()
  };
}

export class CreditService {
  constructor(private readonly pool: Pool) {}

  async createAccountWithInitialGrant(client: PoolClient, userId: string): Promise<void> {
    const account = await client.query(
      `INSERT INTO credit_accounts (user_id, balance)
       VALUES ($1, $2)
       ON CONFLICT (user_id) DO NOTHING
       RETURNING user_id`,
      [userId, INITIAL_CREDITS]
    );
    if (account.rows.length === 1) {
      await client.query(
        `INSERT INTO credit_ledger_entries
          (user_id, round_id, type, amount, balance_after, idempotency_key)
         VALUES ($1, NULL, 'INITIAL_GRANT', $2, $2, $3)`,
        [userId, INITIAL_CREDITS, `initial:${userId}`]
      );
    }
  }

  async getBalance(userId: string): Promise<CreditBalance> {
    const result = await this.pool.query<AccountRow>(
      'SELECT balance, currency, updated_at FROM credit_accounts WHERE user_id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      throw new CreditServiceError('ACCOUNT_NOT_FOUND', 'Credit account not found');
    }
    return mapBalance(userId, result.rows[0]);
  }

  async getHistory(userId: string, limit = 50) {
    const [balance, entries, rounds] = await Promise.all([
      this.getBalance(userId),
      this.pool.query<LedgerRow>(
        'SELECT * FROM credit_ledger_entries WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [userId, limit]
      ),
      this.pool.query<RoundRow>(
        'SELECT * FROM game_rounds WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
        [userId, limit]
      )
    ]);
    return {
      balance,
      entries: entries.rows.map(mapLedgerEntry),
      rounds: rounds.rows.map(mapRound)
    };
  }

  async settleInstantRound(input: {
    userId: string;
    gameId: string;
    betAmount: number;
    payout: number;
    idempotencyKey: string;
    result: Record<string, unknown>;
  }): Promise<SettledRound> {
    const { userId, gameId, betAmount, payout, idempotencyKey, result } = input;
    if (!Number.isSafeInteger(betAmount) || betAmount <= 0) {
      throw new CreditServiceError('INVALID_BET', 'Bet must be a positive integer');
    }
    if (!Number.isSafeInteger(payout) || payout < 0) {
      throw new CreditServiceError('INVALID_PAYOUT', 'Payout must be a non-negative integer');
    }
    if (idempotencyKey.length < 8 || idempotencyKey.length > 128) {
      throw new CreditServiceError('INVALID_IDEMPOTENCY_KEY', 'Idempotency key must contain 8 to 128 characters');
    }

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const accountResult = await client.query<AccountRow>(
        'SELECT balance, currency, updated_at FROM credit_accounts WHERE user_id = $1 FOR UPDATE',
        [userId]
      );
      if (accountResult.rows.length === 0) {
        throw new CreditServiceError('ACCOUNT_NOT_FOUND', 'Credit account not found');
      }

      const existing = await client.query<RoundRow>(
        'SELECT * FROM game_rounds WHERE user_id = $1 AND idempotency_key = $2',
        [userId, idempotencyKey]
      );
      if (existing.rows.length > 0) {
        const round = existing.rows[0];
        if (round.game_id !== gameId || Number(round.bet_amount) !== betAmount) {
          throw new CreditServiceError('IDEMPOTENCY_CONFLICT', 'Idempotency key was used with a different request');
        }
        await client.query('COMMIT');
        return {
          round: mapRound(round),
          balance: mapBalance(userId, accountResult.rows[0])
        };
      }

      const balance = Number(accountResult.rows[0].balance);
      if (balance < betAmount) {
        throw new CreditServiceError('INSUFFICIENT_BALANCE', 'Insufficient virtual credits');
      }

      const balanceAfterBet = balance - betAmount;
      const balanceAfterPayout = balanceAfterBet + payout;
      const roundResult = await client.query<RoundRow>(
        `INSERT INTO game_rounds
          (user_id, game_id, bet_amount, payout, result, status, idempotency_key)
         VALUES ($1, $2, $3, $4, $5::jsonb, 'completed', $6)
         RETURNING *`,
        [userId, gameId, betAmount, payout, JSON.stringify(result), idempotencyKey]
      );
      const round = roundResult.rows[0];

      await client.query(
        `INSERT INTO credit_ledger_entries
          (user_id, round_id, type, amount, balance_after, idempotency_key)
         VALUES ($1, $2, 'BET', $3, $4, $5)`,
        [userId, round.id, -betAmount, balanceAfterBet, `${idempotencyKey}:bet`]
      );
      if (payout > 0) {
        await client.query(
          `INSERT INTO credit_ledger_entries
            (user_id, round_id, type, amount, balance_after, idempotency_key)
           VALUES ($1, $2, 'WIN', $3, $4, $5)`,
          [userId, round.id, payout, balanceAfterPayout, `${idempotencyKey}:win`]
        );
      }
      await client.query(
        'UPDATE credit_accounts SET balance = $2, updated_at = now() WHERE user_id = $1',
        [userId, balanceAfterPayout]
      );
      await client.query('COMMIT');

      return {
        round: mapRound(round),
        balance: {
          userId,
          balance: balanceAfterPayout,
          currency: 'VIRTUAL',
          updatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      await client.query('ROLLBACK');
      if (error instanceof CreditServiceError) {
        throw error;
      }
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
        throw new CreditServiceError('IDEMPOTENCY_CONFLICT', 'Duplicate idempotency key');
      }
      throw error;
    } finally {
      client.release();
    }
  }
}
