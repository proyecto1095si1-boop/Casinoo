export type UserRole = 'player' | 'admin';

export interface PublicUser {
  id: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  user: PublicUser;
  token: string;
}

export type GameCategory = 'slots' | 'instant';
export type GameOrientation = 'landscape' | 'portrait';

export interface CatalogGame {
  id: string;
  name: string;
  providerId: string;
  providerName: string;
  description: string;
  category: GameCategory;
  orientation: GameOrientation;
  imageUrl: string;
  launchUrl: string;
  minBet: number;
  maxBet: number;
  available: boolean;
}

export interface CreditBalance {
  userId: string;
  balance: number;
  currency: 'VIRTUAL';
  updatedAt: string;
}

export type LedgerEntryType = 'INITIAL_GRANT' | 'BET' | 'WIN' | 'ADJUSTMENT';

export interface LedgerEntry {
  id: string;
  type: LedgerEntryType;
  amount: number;
  balanceAfter: number;
  idempotencyKey: string;
  roundId: string | null;
  createdAt: string;
}

export interface GameRound {
  id: string;
  gameId: string;
  status: 'completed' | 'failed';
  betAmount: number;
  payout: number;
  result: unknown;
  createdAt: string;
}

export interface HistoryResponse {
  balance: CreditBalance;
  entries: LedgerEntry[];
  rounds: GameRound[];
}

export interface ProviderLaunch {
  gameId: string;
  userId: string;
  sessionId: string;
  launchUrl: string;
  expiresAt: string;
}

export interface SettledRound {
  round: GameRound;
  balance: CreditBalance;
}

export interface AdminOverview {
  users: number;
  rounds: number;
  ledgerEntries: number;
  recentRounds: GameRound[];
  auditEvents: AuditEvent[];
}

export interface AuditEvent {
  id: string;
  actorUserId: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  metadata: unknown;
  createdAt: string;
}

export interface ApiErrorBody {
  message: string;
  code: string;
}
