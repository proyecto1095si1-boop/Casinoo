export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function formatCredits(value: number): string {
  return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 }).format(value);
}

export function createIdempotencyKey(): string {
  return globalThis.crypto.randomUUID();
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'No se pudo completar la solicitud';
}
