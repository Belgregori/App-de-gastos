export const env = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL?.trim() ?? '',
  aiEndpoint: process.env.EXPO_PUBLIC_AI_ENDPOINT?.trim() ?? '',
} as const;

export function isApiConfigured(): boolean {
  return env.apiUrl.length > 0;
}

export function isAiConfigured(): boolean {
  return env.aiEndpoint.length > 0;
}
