import assert from 'node:assert/strict';
import test from 'node:test';
import type { Pool, PoolClient } from 'pg';
import { CreditService, CreditServiceError } from './index';

interface FakeClient {
  client: PoolClient;
  queries: string[];
  balance: () => number;
}

function fakeClient(initialBalance: number): FakeClient {
  let balance = initialBalance;
  const queries: string[] = [];
  const client = {
    query: async (text: string, params: unknown[] = []) => {
      queries.push(text);
      if (text.includes('FOR UPDATE')) {
        return { rowCount: 1, rows: [{ balance: String(balance), currency: 'VIRTUAL', updated_at: new Date() }] };
      }
      if (text.includes('FROM game_rounds WHERE user_id')) {
        return { rowCount: 0, rows: [] };
      }
      if (text.includes('INSERT INTO game_rounds')) {
        return {
          rowCount: 1,
          rows: [{
            id: 'round-1',
            user_id: String(params[0]),
            game_id: String(params[1]),
            bet_amount: String(params[2]),
            payout: String(params[3]),
            result: JSON.parse(String(params[4])),
            status: 'completed',
            created_at: new Date()
          }]
        };
      }
      if (text.includes('UPDATE credit_accounts')) {
        balance = Number(params[1]);
      }
      return { rowCount: 1, rows: [] };
    },
    release: () => undefined
  } as unknown as PoolClient;
  return { client, queries, balance: () => balance };
}

function serviceWith(fake: FakeClient): CreditService {
  const pool = { connect: async () => fake.client } as unknown as Pool;
  return new CreditService(pool);
}

test('settles debit and win in one transaction', async () => {
  const fake = fakeClient(1000);
  const service = serviceWith(fake);
  const result = await service.settleInstantRound({
    userId: 'user-1',
    gameId: 'midnight-dice',
    betAmount: 100,
    payout: 500,
    idempotencyKey: 'request-1234',
    result: { roll: 4 }
  });
  assert.equal(result.balance.balance, 1400);
  assert.equal(fake.balance(), 1400);
  assert.ok(fake.queries.includes('BEGIN'));
  assert.ok(fake.queries.includes('COMMIT'));
  assert.equal(fake.queries.filter((query) => query.includes('INSERT INTO credit_ledger_entries')).length, 2);
});

test('rejects insufficient balance and rolls back', async () => {
  const fake = fakeClient(50);
  const service = serviceWith(fake);
  await assert.rejects(
    () => service.settleInstantRound({
      userId: 'user-1',
      gameId: 'midnight-dice',
      betAmount: 100,
      payout: 0,
      idempotencyKey: 'request-1234',
      result: { roll: 1 }
    }),
    (error: unknown) => error instanceof CreditServiceError && error.code === 'INSUFFICIENT_BALANCE'
  );
  assert.ok(fake.queries.includes('ROLLBACK'));
  assert.equal(fake.balance(), 50);
});
