import { BadRequestException, Controller, HttpException, Inject, Param, Post, Body, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import { playDemoGame } from '@premium/game-catalog';
import { CreditService, CreditServiceError } from '@premium/virtual-credits';
import { PlayGameDto } from './dto';
import { SessionGuard, type AuthenticatedRequest } from './session.guard';

@Controller('games')
@UseGuards(SessionGuard)
export class GamesController {
  constructor(@Inject(CreditService) private readonly credits: CreditService) {}

  @Post(':gameId/play')
  async play(@Param('gameId') gameId: string, @Body(new ValidationPipe({ expectedType: PlayGameDto, whitelist: true, transform: true })) dto: PlayGameDto, @Req() request: AuthenticatedRequest) {
    try {
      const demo = playDemoGame(gameId, dto.betAmount, dto.input ?? {}, randomInt);
      return await this.credits.settleInstantRound({
        userId: request.user.id,
        gameId,
        betAmount: dto.betAmount,
        payout: demo.payout,
        idempotencyKey: dto.idempotencyKey,
        result: demo.result
      });
    } catch (error) {
      if (error instanceof CreditServiceError) {
        const status = error.code === 'IDEMPOTENCY_CONFLICT' ? 409 : 400;
        throw new HttpException({ message: error.message, code: error.code }, status);
      }
      if (error instanceof Error && ['GAME_NOT_AVAILABLE', 'INVALID_PREDICTION', 'BET_MUST_BE_POSITIVE_INTEGER'].includes(error.message)) {
        throw new BadRequestException({ message: error.message, code: error.message });
      }
      throw error;
    }
  }
}
