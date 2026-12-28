import { Module } from '@nestjs/common';
import { DEMO_GAMES } from '@premium/game-catalog';
import { SimulatedProviderAdapter } from '@premium/provider-adapters';
import { CreditService } from '@premium/virtual-credits';
import { AdminController } from './admin.controller';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CatalogController } from './catalog.controller';
import { CreditsController } from './credits.controller';
import { DatabaseService } from './database.service';
import { FavoritesController } from './favorites.controller';
import { GamesController } from './games.controller';
import { AdminGuard, SessionGuard } from './session.guard';

@Module({
  controllers: [AuthController, CatalogController, CreditsController, GamesController, FavoritesController, AdminController],
  providers: [
    DatabaseService,
    AuthService,
    SessionGuard,
    AdminGuard,
    {
      provide: CreditService,
      useFactory: (database: DatabaseService) => new CreditService(database.getPool()),
      inject: [DatabaseService]
    },
    {
      provide: SimulatedProviderAdapter,
      useFactory: () => new SimulatedProviderAdapter(DEMO_GAMES),
      inject: []
    }
  ]
})
export class AppModule {}
