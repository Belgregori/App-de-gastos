import { env, isAiConfigured } from './env';

export class AiNotConfiguredError extends Error {
  constructor() {
    super('EXPO_PUBLIC_AI_ENDPOINT no está configurado.');
    this.name = 'AiNotConfiguredError';
  }
}

export interface AssistantRequest {
  prompt: string;
}

export interface AssistantResponse {
  message: string;
}

export async function askAssistant(payload: AssistantRequest): Promise<AssistantResponse> {
  if (!isAiConfigured()) {
    throw new AiNotConfiguredError();
  }

  const response = await fetch(env.aiEndpoint, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Error del asistente (${response.status})`);
  }

  return (await response.json()) as AssistantResponse;
}
