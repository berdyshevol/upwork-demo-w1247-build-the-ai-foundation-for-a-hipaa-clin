import { NextResponse } from 'next/server';
import { guard } from '@/plugin/hooks/lib/phi.mjs';
import { appendAudit } from '@/lib/store';

export const dynamic = 'force-dynamic';

const MAX_CHARS = 8000;

/** POST { text } -> { masked, verdict, reason, detections, audit }. The raw text is never stored or logged. */
export async function POST(req: Request) {
  let text: unknown;
  try {
    ({ text } = (await req.json()) as { text?: unknown });
  } catch {
    return NextResponse.json({ error: 'Body must be JSON: { "text": "..." }' }, { status: 400 });
  }
  if (typeof text !== 'string' || !text.trim()) {
    return NextResponse.json({ error: 'Paste some text to check.' }, { status: 400 });
  }
  if (text.length > MAX_CHARS) {
    return NextResponse.json({ error: `Text is over ${MAX_CHARS} characters.` }, { status: 413 });
  }
  const result = guard(text);
  const audit = await appendAudit({
    ts: new Date().toISOString(),
    verdict: result.verdict,
    phiTypes: result.detections.map((d) => d.type),
    counts: Object.fromEntries(result.detections.map((d) => [d.type, d.count])),
  });
  return NextResponse.json({
    masked: result.masked,
    verdict: result.verdict,
    reason: result.reason,
    detections: result.detections,
    audit,
  });
}
