import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import pg from 'pg';
import type { AdminOverview, AuthResponse, HistoryResponse, SettledRound } from '@premium/shared-types';
import { AppModule } from '../src/app.module';

test('registration and idempotent game play use the real database', async (t) => {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required for integration tests');
  }
  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  await app.listen(0, '127.0.0.1');
  t.after(() => app.close());

  const address = app.getHttpServer().address();
  const baseUrl = `http://127.0.0.1:${address.port}/api`;
  const email = `player-${randomUUID()}@example.com`;
  const registerResponse = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'integration-password' })
  });
  const auth = await registerResponse.json() as AuthResponse;
  assert.equal(registerResponse.status, 201, JSON.stringify(auth));
  assert.equal(auth.user.role, 'player');

  const headers = {
    Authorization: `Bearer ${auth.token}`,
    'Content-Type': 'application/json'
  };
  const idempotencyKey = `integration-${randomUUID()}`;
  const play = () => fetch(`${baseUrl}/games/midnight-dice/play`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ betAmount: 100, idempotencyKey, input: { prediction: 1 } })
  });

  const firstResponse = await play();
  assert.equal(firstResponse.status, 201);
  const first = await firstResponse.json() as SettledRound;
  const secondResponse = await play();
  assert.equal(secondResponse.status, 201);
  const second = await secondResponse.json() as SettledRound;

  assert.equal(first.round.id, second.round.id);
  assert.equal(first.balance.balance, second.balance.balance);

  const historyResponse = await fetch(`${baseUrl}/credits/history`, { headers });
  assert.equal(historyResponse.status, 200);
  const history = await historyResponse.json() as HistoryResponse;
  const roundEntries = history.entries.filter((entry) => entry.roundId === first.round.id);
  assert.equal(roundEntries.length, first.round.payout > 0 ? 2 : 1);

  const insufficientResponse = await fetch(`${baseUrl}/games/midnight-dice/play`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      betAmount: 1000000,
      idempotencyKey: `insufficient-${randomUUID()}`,
      input: { prediction: 1 }
    })
  });
  assert.equal(insufficientResponse.status, 400);
  const insufficient = await insufficientResponse.json() as { code: string };
  assert.equal(insufficient.code, 'INSUFFICIENT_BALANCE');

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query('UPDATE users SET role = $1 WHERE id = $2', ['admin', auth.user.id]);
  } finally {
    await client.end();
  }
  const adminResponse = await fetch(`${baseUrl}/admin/overview`, { headers });
  assert.equal(adminResponse.status, 200);
  const overview = await adminResponse.json() as AdminOverview;
  assert.ok(overview.users >= 1);
  assert.ok(overview.rounds >= 1);
});
