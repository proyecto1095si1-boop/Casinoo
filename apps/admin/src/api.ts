import { ApiClient } from '@premium/api-client';

export const api = new ApiClient(import.meta.env.VITE_API_URL ?? '/api');
