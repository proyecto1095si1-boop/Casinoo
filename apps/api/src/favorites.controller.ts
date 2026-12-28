import { BadRequestException, Controller, Delete, Get, Inject, Param, Put, Req, UseGuards } from '@nestjs/common';
import { getDemoGame } from '@premium/game-catalog';
import { DatabaseService } from './database.service';
import { SessionGuard, type AuthenticatedRequest } from './session.guard';

@Controller('favorites')
@UseGuards(SessionGuard)
export class FavoritesController {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  @Get()
  async list(@Req() request: AuthenticatedRequest) {
    const result = await this.database.getPool().query<{ game_id: string }>(
      'SELECT game_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC',
      [request.user.id]
    );
    return result.rows.map((row) => row.game_id);
  }

  @Put(':gameId')
  async add(@Param('gameId') gameId: string, @Req() request: AuthenticatedRequest) {
    if (!getDemoGame(gameId)) {
      throw new BadRequestException('Game not found');
    }
    await this.database.getPool().query(
      `INSERT INTO favorites (user_id, game_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [request.user.id, gameId]
    );
    return { gameId, favorite: true };
  }

  @Delete(':gameId')
  async remove(@Param('gameId') gameId: string, @Req() request: AuthenticatedRequest) {
    await this.database.getPool().query(
      'DELETE FROM favorites WHERE user_id = $1 AND game_id = $2',
      [request.user.id, gameId]
    );
    return { gameId, favorite: false };
  }
}
