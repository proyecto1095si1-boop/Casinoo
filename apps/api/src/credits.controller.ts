import { Controller, Get, Inject, Req, UseGuards } from '@nestjs/common';
import { CreditService } from '@premium/virtual-credits';
import { SessionGuard, type AuthenticatedRequest } from './session.guard';

@Controller('credits')
@UseGuards(SessionGuard)
export class CreditsController {
  constructor(@Inject(CreditService) private readonly credits: CreditService) {}

  @Get('balance')
  balance(@Req() request: AuthenticatedRequest) {
    return this.credits.getBalance(request.user.id);
  }

  @Get('history')
  history(@Req() request: AuthenticatedRequest) {
    return this.credits.getHistory(request.user.id);
  }
}
