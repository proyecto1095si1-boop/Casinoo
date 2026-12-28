import assert from 'node:assert/strict';
import test from 'node:test';
import { getDemoGame, listDemoGames, playDemoGame } from './index';

test('catalog contains only available simulated games', () => {
  const games = listDemoGames();
  assert.equal(games.length, 3);
  assert.ok(games.every((game) => game.providerId === 'simulated' && game.available));
  assert.equal(getDemoGame('missing'), undefined);
});

test('dice pays five times the bet on a matching prediction', () => {
  const outcome = playDemoGame('midnight-dice', 100, { prediction: 4 }, () => 4);
  assert.deepEqual(outcome.result, { roll: 4, prediction: 4, win: true });
  assert.equal(outcome.payout, 500);
});

test('dice rejects an invalid prediction', () => {
  assert.throws(() => playDemoGame('midnight-dice', 100, { prediction: 7 }, () => 1), /INVALID_PREDICTION/);
});

test('reels pay twelve times for three equal symbols', () => {
  const outcome = playDemoGame('golden-reels', 100, {}, () => 2);
  assert.deepEqual(outcome.result, { reels: ['C', 'C', 'C'], multiplier: 12 });
  assert.equal(outcome.payout, 1200);
});

test('drop returns an integer payout', () => {
  const outcome = playDemoGame('champagne-drop', 105, {}, () => 7);
  assert.equal(outcome.result.factor, 10);
  assert.equal(outcome.payout, 1050);
});
