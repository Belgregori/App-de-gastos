import { env, isApiConfigured } from './env';

export class ApiNotConfiguredError extends Error {
  constructor() {
    super('EXPO_PUBLIC_API_URL no está configurada.');
    this.name = 'ApiNotConfiguredError';
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  if (!isApiConfigured()) {
    throw new ApiNotConfiguredError();
  }

  const response = await fetch(`${env.apiUrl}${path}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Error de API (${response.status})`);
  }

  return (await response.json()) as T;
}
