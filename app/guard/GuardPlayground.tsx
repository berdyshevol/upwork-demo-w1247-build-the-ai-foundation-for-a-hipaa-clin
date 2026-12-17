'use client';

import { useState } from 'react';
import { AuditTrail } from '@/components/AuditTrail';
import { useHydrated } from '@/lib/use-hydrated';
import type { AuditEntry } from '@/lib/store';
import type { Detection, Verdict } from '@/plugin/hooks/lib/phi.mjs';

const SAMPLES = [
  {
    label: 'Sample note',
    text: 'John Smith, DOB 04/12/1968, MRN 00483921, (434) 555-0192',
  },
  {
    label: 'Referral email',
    text: 'Referral from Dr. Patel: Mrs. Linda Carter (linda.carter@example.com), lives at 412 Oak Hill Rd, Charlottesville, VA 22901. Needs a lumbar MRI prior auth, CPT 72148.',
  },
  {
    label: 'Note with SSN',
    text: 'Pt: Maria Lopez, SSN 123-45-6789, self-pay estimate for knee arthroscopy.',
  },
];

interface Result {
  masked: string;
  verdict: Verdict;
  reason: string;
  detections: Detection[];
}

function Highlighted({ text }: { text: string }) {
  const parts = text.split(/(\[[A-Z]+\])/g);
  return (
    <>
      {parts.map((p, i) => (/^\[[A-Z]+\]$/.test(p) ? <span key={i} className="token">{p}</span> : p))}
    </>
  );
}

export function GuardPlayground({ initialAudit }: { initialAudit: AuditEntry[] }) {
  const [text, setText] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [audit, setAudit] = useState(initialAudit);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const hydrated = useHydrated();

  async function check() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/guard', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Check failed.');
        return;
      }
      setResult(data);
      setAudit(data.audit);
    } catch {
      setError('Network error, try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <div className="card space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">Synthetic samples:</span>
            {SAMPLES.map((s) => (
              <button key={s.label} type="button" className="btn-ghost text-xs" onClick={() => setText(s.text)}>
                {s.label}
              </button>
            ))}
          </div>
          <label htmlFor="guard-text" className="block text-sm font-medium">
            Text to check
          </label>
          <textarea
            id="guard-text"
            className="h-36 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm"
            placeholder="Paste a synthetic note, email or message…"
            value={text}
            disabled={!hydrated}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex items-center gap-3">
            <button type="button" className="btn" onClick={check} disabled={!hydrated || busy || !text.trim()}>
              {busy ? 'Checking…' : 'Check'}
            </button>
            <span className="text-xs text-slate-500">Runs server-side. Your text is not stored; only the verdict and counts are logged.</span>
          </div>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </div>

        {result && (
          <div className="card space-y-3">
            <div className="flex items-center gap-3">
              <span
                data-testid="verdict"
                className={`rounded-md px-2.5 py-1 text-sm font-semibold ${
                  result.verdict === 'blocked' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {result.verdict}
              </span>
              <span data-testid="reason" className="text-sm text-slate-600">{result.reason}</span>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {result.verdict === 'blocked' ? 'Masked preview (not sent anywhere)' : 'Masked text, safe to send to a model'}
              </p>
              <pre data-testid="masked-output" className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-mono text-sm"><Highlighted text={result.masked} /></pre>
            </div>
            {result.detections.length > 0 && (
              <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                {result.detections.map((d) => (
                  <span key={d.type} className="rounded bg-slate-100 px-1.5 py-0.5">[{d.type}] ×{d.count}</span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <aside className="card h-fit space-y-3">
        <h2 className="font-semibold">Audit trail</h2>
        <p className="text-xs text-slate-500">Timestamp, verdict, PHI types and counts. Never the text. Last 20 checks, kept in your browser cookie.</p>
        <AuditTrail entries={audit} />
      </aside>
    </div>
  );
}
