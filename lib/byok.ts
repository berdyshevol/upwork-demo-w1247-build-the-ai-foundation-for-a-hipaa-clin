// Visitor's own provider key. Lives ONLY in their browser's localStorage under "byok".
export type Provider = 'anthropic' | 'openai' | 'google' | 'mock';

export interface Byok {
  provider: Provider;
  apiKey: string;
  model: string;
}

export const PROVIDERS: { id: Exclude<Provider, 'mock'>; label: string; models: string[] }[] = [
  { id: 'anthropic', label: 'Anthropic', models: ['claude-haiku-4-5', 'claude-sonnet-4-6', 'claude-opus-4-7'] },
  { id: 'openai', label: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o', 'o1-mini'] },
  { id: 'google', label: 'Google', models: ['gemini-2.0-flash', 'gemini-2.5-pro'] },
];

export const BYOK_KEY = 'byok';
export const BYOK_HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';

export function loadByok(): Byok | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = JSON.parse(localStorage.getItem(BYOK_KEY) ?? 'null') as Byok | null;
    return v && v.provider && v.apiKey ? v : null;
  } catch {
    return null;
  }
}
