import type { CatalogGame } from '@premium/shared-types';

export type RandomInt = (min: number, max: number) => number;

export interface DemoGameResult {
  result: Record<string, unknown>;
  payout: number;
}

export const DEMO_GAMES: CatalogGame[] = [
  {
    id: 'midnight-dice',
    name: 'Midnight Dice',
    providerId: 'simulated',
    providerName: 'Premium Simulated Provider',
    description: 'Adivina el dado dorado y multiplica tus créditos virtuales.',
    category: 'instant',
    orientation: 'portrait',
    imageUrl: '/games/midnight-dice.svg',
    launchUrl: '/games/midnight-dice',
    minBet: 10,
    maxBet: 10000,
    available: true
  },
  {
    id: 'golden-reels',
    name: 'Golden Reels',
    providerId: 'simulated',
    providerName: 'Premium Simulated Provider',
    description: 'Alinea los símbolos premium en una slot machine virtual.',
    category: 'slots',
    orientation: 'landscape',
    imageUrl: '/games/golden-reels.svg',
    launchUrl: '/games/golden-reels',
    minBet: 10,
    maxBet: 10000,
    available: true
  },
  {
    id: 'champagne-drop',
    name: 'Champagne Drop',
    providerId: 'simulated',
    providerName: 'Premium Simulated Provider',
    description: 'Suelta la copa y descubre el multiplicador virtual.',
    category: 'instant',
    orientation: 'portrait',
    imageUrl: '/games/champagne-drop.svg',
    launchUrl: '/games/champagne-drop',
    minBet: 10,
    maxBet: 10000,
    available: true
  }
];

export function listDemoGames(): CatalogGame[] {
  return DEMO_GAMES.map((game) => ({ ...game }));
}

export function getDemoGame(gameId: string): CatalogGame | undefined {
  return DEMO_GAMES.find((game) => game.id === gameId);
}

export function playDemoGame(
  gameId: string,
  betAmount: number,
  input: Record<string, unknown> | undefined,
  randomInt: RandomInt
): DemoGameResult {
  if (!Number.isSafeInteger(betAmount) || betAmount <= 0) {
    throw new Error('BET_MUST_BE_POSITIVE_INTEGER');
  }

  const game = getDemoGame(gameId);
  if (!game || !game.available) {
    throw new Error('GAME_NOT_AVAILABLE');
  }

  if (gameId === 'midnight-dice') {
    const prediction = Number(input?.prediction);
    if (!Number.isInteger(prediction) || prediction < 1 || prediction > 6) {
      throw new Error('INVALID_PREDICTION');
    }
    const roll = randomInt(1, 6);
    const win = roll === prediction;
    return {
      result: { roll, prediction, win },
      payout: win ? betAmount * 5 : 0
    };
  }

  if (gameId === 'golden-reels') {
    const symbols = ['A', 'B', 'C', 'D', 'E', 'F'];
    const reels = [randomInt(0, symbols.length - 1), randomInt(0, symbols.length - 1), randomInt(0, symbols.length - 1)].map(
      (index) => symbols[index]
    );
    const unique = new Set(reels);
    const multiplier = unique.size === 1 ? 12 : reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2] ? 2 : 0;
    return {
      result: { reels, multiplier },
      payout: betAmount * multiplier
    };
  }

  const factors = [0, 0, 1, 1, 2, 3, 5, 10];
  const bucket = randomInt(0, factors.length - 1);
  const factor = factors[bucket];
  return {
    result: { bucket, factor },
    payout: betAmount * factor
  };
}
