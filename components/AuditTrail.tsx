import type { AuditEntry } from '@/lib/store';

export function AuditTrail({ entries }: { entries: AuditEntry[] }) {
  return (
    <div data-testid="audit-trail" className="space-y-2">
      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">No checks yet. Each check you run is logged here, newest first.</p>
      ) : (
        <ol className="space-y-2">
          {entries.map((e, i) => (
            <li key={`${e.ts}-${i}`} data-testid="audit-entry" className="rounded-lg border border-slate-200 p-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                    e.verdict === 'blocked' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {e.verdict}
                </span>
                <time className="font-mono text-xs text-slate-500" dateTime={e.ts}>
                  {e.ts.replace('T', ' ').slice(0, 19)} UTC
                </time>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-xs">
                {e.phiTypes.length === 0 ? (
                  <span className="text-slate-500">no PHI detected</span>
                ) : (
                  e.phiTypes.map((t) => (
                    <span key={t} className="rounded bg-slate-100 px-1.5 py-0.5">
                      {t} ×{e.counts[t] ?? 0}
                    </span>
                  ))
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
