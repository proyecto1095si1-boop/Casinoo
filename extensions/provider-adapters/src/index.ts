import type { CatalogGame, ProviderLaunch } from '@premium/shared-types';

export interface ProviderAdapter {
  readonly id: string;
  listCatalog(): Promise<CatalogGame[]>;
  launch(gameId: string, userId: string, sessionId: string): Promise<ProviderLaunch>;
  availability(): Promise<boolean>;
}

export class SimulatedProviderAdapter implements ProviderAdapter {
  readonly id = 'simulated';

  constructor(private readonly games: CatalogGame[]) {}

  async listCatalog(): Promise<CatalogGame[]> {
    return this.games.map((game) => ({ ...game }));
  }

  async launch(gameId: string, userId: string, sessionId: string): Promise<ProviderLaunch> {
    if (!this.games.some((game) => game.id === gameId && game.available)) {
      throw new Error('GAME_NOT_AVAILABLE');
    }
    return {
      gameId,
      userId,
      sessionId,
      launchUrl: `/games/${gameId}?session=${encodeURIComponent(sessionId)}`,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString()
    };
  }

  async availability(): Promise<boolean> {
    return true;
  }
}
