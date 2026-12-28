import assert from 'node:assert/strict';
import test from 'node:test';
import { DEMO_GAMES } from '@premium/game-catalog';
import { SimulatedProviderAdapter } from './index';

test('simulated provider launches only catalog games', async () => {
  const provider = new SimulatedProviderAdapter(DEMO_GAMES);
  const launch = await provider.launch('midnight-dice', 'user-1', 'session-1');
  assert.equal(launch.gameId, 'midnight-dice');
  assert.match(launch.launchUrl, /midnight-dice\?session=session-1/);
  await assert.rejects(() => provider.launch('missing', 'user-1', 'session-1'), /GAME_NOT_AVAILABLE/);
});

test('simulated provider reports availability', async () => {
  const provider = new SimulatedProviderAdapter(DEMO_GAMES);
  assert.equal(await provider.availability(), true);
  assert.equal((await provider.listCatalog()).length, 3);
});
