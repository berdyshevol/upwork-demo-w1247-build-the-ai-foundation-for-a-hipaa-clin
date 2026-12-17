// Shared AI fallback for visitors without their own key.
// DEMO_LLM_URL is read here only (server). No token, no provider key: the gateway adds its own.
// The client never sees the URL. The prompt is built server-side from seeded skill instructions
// and a note the PHI guard has masked here again, so this route cannot be used to send raw PHI
// or arbitrary prompts on the author's key.
import { NextResponse } from 'next/server';
import { getSkill } from '@/data/skills';
import { guard } from '@/plugin/hooks/lib/phi.mjs';

export const dynamic = 'force-dynamic';

const MAX_NOTE = 1500;

function base(): string | null {
  const v = process.env.DEMO_LLM_URL;
  return v && v.trim() ? v.trim().replace(/\/+$/, '') : null;
}

export async function POST(req: Request) {
  const url = base();
  if (!url) return NextResponse.json({ fallback: 'off' }, { status: 503 });
  const { slug, note } = (await req.json().catch(() => ({}))) as { slug?: string; note?: string };
  const skill = slug ? getSkill(slug) : undefined;
  if (!skill || typeof note !== 'string' || !note.trim()) {
    return NextResponse.json({ error: 'Unknown skill or empty note.' }, { status: 400 });
  }
  const g = guard(note.slice(0, MAX_NOTE));
  if (g.verdict === 'blocked') return NextResponse.json({ error: `Blocked by PHI guard: ${g.reason}` }, { status: 422 });

  const prompt = `${skill.instructions}\n\n---\nInput:\n${g.masked}`;
  try {
    const created = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, profile: 'simple' }),
    });
    if (created.status === 429) return NextResponse.json({ error: 'rate limited' }, { status: 429 });
    if (!created.ok) return NextResponse.json({ error: `Shared AI returned ${created.status}.` }, { status: 502 });
    const { id } = (await created.json()) as { id?: number | string };
    if (id === undefined) return NextResponse.json({ error: 'Shared AI returned no job id.' }, { status: 502 });
    return NextResponse.json({ id });
  } catch {
    return NextResponse.json({ error: 'Shared AI is unreachable.' }, { status: 502 });
  }
}

export async function GET(req: Request) {
  const url = base();
  if (!url) return NextResponse.json({ fallback: 'off' }, { status: 503 });
  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!/^[\w-]{1,40}$/.test(id)) return NextResponse.json({ status: 'error', error: 'Bad job id.' }, { status: 400 });
  try {
    const res = await fetch(`${url}/${id}`, { cache: 'no-store' });
    const job = (await res.json()) as { status?: string; response?: string; error?: string };
    return NextResponse.json({ status: job.status ?? 'error', response: job.response, error: job.error });
  } catch {
    return NextResponse.json({ status: 'error', error: 'Shared AI is unreachable.' }, { status: 502 });
  }
}
