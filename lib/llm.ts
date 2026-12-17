// Client-side LLM access. Three paths, in order:
//   1. Visitor's own key (BYOK): browser -> provider directly via the AI SDK. Fast. Never touches our server.
//   2. No key: the author's shared queue, through our own /api/ask route (slow, server-side).
//   3. Shared queue not configured: return the BYOK hint.
// provider "mock" returns deterministic output for tests.
import { generateText, type LanguageModel } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import type { Byok } from './byok';

export function getModel(cfg: Byok): LanguageModel {
  switch (cfg.provider) {
    case 'anthropic':
      return createAnthropic({
        apiKey: cfg.apiKey,
        // Anthropic's equivalent of dangerouslyAllowBrowser: the call goes browser -> Anthropic.
        headers: { 'anthropic-dangerous-direct-browser-access': 'true' },
      })(cfg.model);
    case 'openai':
      return createOpenAI({ apiKey: cfg.apiKey })(cfg.model);
    case 'google':
      return createGoogleGenerativeAI({ apiKey: cfg.apiKey })(cfg.model);
    default:
      throw new Error(`Unknown provider ${cfg.provider}`);
  }
}

export type SkillRun =
  | { kind: 'answer'; text: string; via: 'byok' | 'mock' | 'shared' }
  | { kind: 'hint' }
  | { kind: 'error'; message: string };

export interface SkillInput {
  slug: string;
  name: string;
  version: string;
  instructions: string;
  maskedNote: string;
}

export async function runWithKey(cfg: Byok, input: SkillInput): Promise<SkillRun> {
  if (cfg.provider === 'mock') {
    return {
      kind: 'answer',
      via: 'mock',
      text: `[mock] ${input.name} ${input.version} output for the masked note:\n${input.maskedNote}`,
    };
  }
  try {
    const { text } = await generateText({
      model: getModel(cfg),
      system: input.instructions,
      prompt: input.maskedNote,
    });
    return { kind: 'answer', via: 'byok', text };
  } catch (e) {
    return { kind: 'error', message: e instanceof Error ? e.message : String(e) };
  }
}

const POLL_MS = 2000;
const GIVE_UP_MS = 3 * 60 * 1000;

/** Shared fallback. Server holds DEMO_LLM_URL; we only talk to our own route. */
export async function runShared(
  slug: string,
  note: string,
  onWait: (seconds: number) => void,
  signal?: { cancelled: boolean },
): Promise<SkillRun> {
  const created = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ slug, note }),
  });
  const body = await created.json().catch(() => ({}));
  if (created.status === 503) return { kind: 'hint' };
  if (created.status === 429) return { kind: 'error', message: 'The shared key is busy right now. Try again in a minute, or add your own key in Settings.' };
  if (!created.ok || !body.id) return { kind: 'error', message: body.error ?? 'Shared AI is unavailable.' };

  const started = Date.now();
  while (Date.now() - started < GIVE_UP_MS) {
    if (signal?.cancelled) return { kind: 'error', message: 'Cancelled.' };
    await new Promise((r) => setTimeout(r, POLL_MS));
    onWait(Math.round((Date.now() - started) / 1000));
    const res = await fetch(`/api/ask?id=${encodeURIComponent(String(body.id))}`);
    const job = await res.json().catch(() => ({ status: 'error', error: 'Bad response' }));
    if (job.status === 'running') continue;
    if (job.status === 'done') return { kind: 'answer', via: 'shared', text: String(job.response ?? '') };
    return { kind: 'error', message: job.error ?? 'The shared job failed.' };
  }
  return { kind: 'error', message: 'Gave up after 3 minutes on the shared queue. Add your own key in Settings for instant replies.' };
}
