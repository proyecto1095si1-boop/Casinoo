import { Controller, Get, Inject, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { SimulatedProviderAdapter } from '@premium/provider-adapters';
import { SessionGuard, type AuthenticatedRequest } from './session.guard';

@Controller()
export class CatalogController {
  constructor(@Inject(SimulatedProviderAdapter) private readonly provider: SimulatedProviderAdapter) {}

  @Get('catalog')
  catalog() {
    return this.provider.listCatalog();
  }

  @Get('catalog/:gameId')
  async game(@Param('gameId') gameId: string) {
    const games = await this.provider.listCatalog();
    const game = games.find((item) => item.id === gameId);
    if (!game) {
      throw new NotFoundException({ message: 'Game not found', code: 'GAME_NOT_FOUND' });
    }
    return game;
  }

  @Get('providers/simulated/availability')
  availability() {
    return this.provider.availability().then((available) => ({ providerId: this.provider.id, available }));
  }

  @Post('providers/simulated/launch/:gameId')
  @UseGuards(SessionGuard)
  launch(@Param('gameId') gameId: string, @Req() request: AuthenticatedRequest) {
    return this.provider.launch(gameId, request.user.id, randomUUID());
  }
}
