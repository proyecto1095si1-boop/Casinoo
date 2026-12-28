import type {
  AdminOverview,
  AuthResponse,
  CatalogGame,
  CreditBalance,
  HistoryResponse,
  ProviderLaunch,
  PublicUser,
  SettledRound
} from '@premium/shared-types';

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export class ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly token?: string
  ) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (this.token) {
      headers.set('Authorization', `Bearer ${this.token}`);
    }
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
      credentials: 'include'
    });
    const body = await response.json().catch(() => null) as { message?: string; code?: string } | null;
    if (!response.ok) {
      throw new ApiClientError(
        response.status,
        body?.code ?? 'REQUEST_FAILED',
        body?.message ?? `Request failed with status ${response.status}`
      );
    }
    return body as T;
  }

  register(email: string, password: string): Promise<AuthResponse> {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
  }

  login(email: string, password: string): Promise<AuthResponse> {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  }

  logout(): Promise<{ ok: boolean }> {
    return this.request('/auth/logout', { method: 'POST' });
  }

  me(): Promise<PublicUser> {
    return this.request('/auth/me');
  }

  catalog(): Promise<CatalogGame[]> {
    return this.request('/catalog');
  }

  balance(): Promise<CreditBalance> {
    return this.request('/credits/balance');
  }

  history(): Promise<HistoryResponse> {
    return this.request('/credits/history');
  }

  play(gameId: string, betAmount: number, idempotencyKey: string, input?: Record<string, unknown>): Promise<SettledRound> {
    return this.request(`/games/${gameId}/play`, {
      method: 'POST',
      body: JSON.stringify({ betAmount, idempotencyKey, input })
    });
  }

  launch(gameId: string): Promise<ProviderLaunch> {
    return this.request(`/providers/simulated/launch/${gameId}`, { method: 'POST' });
  }

  favorites(): Promise<string[]> {
    return this.request('/favorites');
  }

  addFavorite(gameId: string): Promise<{ gameId: string; favorite: boolean }> {
    return this.request(`/favorites/${gameId}`, { method: 'PUT' });
  }

  removeFavorite(gameId: string): Promise<{ gameId: string; favorite: boolean }> {
    return this.request(`/favorites/${gameId}`, { method: 'DELETE' });
  }

  adminOverview(): Promise<AdminOverview> {
    return this.request('/admin/overview');
  }
}
