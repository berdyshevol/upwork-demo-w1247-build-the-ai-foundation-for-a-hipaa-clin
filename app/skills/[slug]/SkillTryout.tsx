'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BYOK_HINT, loadByok } from '@/lib/byok';
import { runShared, runWithKey, type SkillRun } from '@/lib/llm';
import { useHydrated } from '@/lib/use-hydrated';

interface Props {
  slug: string;
  name: string;
  version: string;
  instructions: string;
  sample: string;
}

interface GuardOut {
  masked: string;
  verdict: string;
  reason: string;
}

export function SkillTryout({ slug, name, version, instructions, sample }: Props) {
  const [note, setNote] = useState(sample);
  const [guardOut, setGuardOut] = useState<GuardOut | null>(null);
  const [result, setResult] = useState<SkillRun | null>(null);
  const [phase, setPhase] = useState<'idle' | 'guard' | 'model' | 'shared'>('idle');
  const [waited, setWaited] = useState(0);
  const hydrated = useHydrated();

  async function run() {
    setResult(null);
    setGuardOut(null);
    setWaited(0);
    setPhase('guard');
    try {
      const res = await fetch('/api/guard', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: note }),
      });
      const g = await res.json();
      if (!res.ok) {
        setResult({ kind: 'error', message: g.error ?? 'Guard check failed.' });
        return;
      }
      setGuardOut(g);
      if (g.verdict === 'blocked') return; // never reaches a model

      const byok = loadByok();
      if (byok) {
        setPhase('model');
        setResult(await runWithKey(byok, { slug, name, version, instructions, maskedNote: g.masked }));
      } else {
        setPhase('shared');
        setResult(await runShared(slug, g.masked, setWaited));
      }
    } catch {
      setResult({ kind: 'error', message: 'Network error, try again.' });
    } finally {
      setPhase('idle');
    }
  }

  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Try this skill</h2>
        <span className="text-xs text-slate-500">
          Note → PHI guard → model. Uses your own key from <Link className="underline" href="/settings">Settings</Link> if set
          (fast, browser to provider); otherwise the author&apos;s shared key (slow, queued).
        </span>
      </div>
      <label htmlFor="case-note" className="block text-sm font-medium">Case note</label>
      <textarea
        id="case-note"
        className="h-24 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm"
        value={note}
        disabled={!hydrated}
        onChange={(e) => setNote(e.target.value)}
      />
      <button type="button" className="btn" onClick={run} disabled={!hydrated || phase !== 'idle' || !note.trim()}>
        {phase === 'idle' ? 'Run skill' : 'Running…'}
      </button>

      {guardOut && (
        <div data-testid="skill-guard" className="rounded-lg border border-slate-200 p-3 text-sm">
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${guardOut.verdict === 'blocked' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
            {guardOut.verdict}
          </span>
          {guardOut.reason}
          {guardOut.verdict === 'blocked' ? (
            <p className="mt-1 text-xs text-red-700">Nothing was sent to a model.</p>
          ) : (
            <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-slate-600">Sent to model: {guardOut.masked}</pre>
          )}
        </div>
      )}

      {phase === 'shared' && (
        <p className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900">
          Answering on the author&apos;s shared key, this takes a while ({waited}s). Add your own key in Settings for instant replies.
        </p>
      )}
      {phase === 'model' && <p className="text-sm text-slate-500">Calling your provider…</p>}

      {result?.kind === 'answer' && (
        <div className="space-y-1">
          <p className="text-xs text-slate-500">
            {result.via === 'shared' ? 'Answered on the author\'s shared key.' : result.via === 'mock' ? 'Mock provider (test mode).' : 'Answered with your own key.'}
          </p>
          <pre data-testid="ai-output" className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm">{result.text}</pre>
        </div>
      )}
      {result?.kind === 'hint' && (
        <p data-testid="ai-hint" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          {BYOK_HINT} <Link href="/settings" className="underline">Open Settings</Link>
        </p>
      )}
      {result?.kind === 'error' && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{result.message}</p>}
    </section>
  );
}
