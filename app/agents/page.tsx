import { AGENT, AGENT_RUNS } from '@/data/agents';
import { FILES } from '@/lib/repo';
import { SourceLink } from '@/components/SourceLink';

function fmtDuration(ms: number) {
  return `${(ms / 1000).toFixed(1)}s`;
}

export default function AgentsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Scheduled agents</h1>
        <p className="max-w-3xl text-sm text-slate-600">
          Cloud agents run from GitHub Actions on a cron, using the Claude Agent SDK with the clinic plugin loaded. This site
          shows their run logs; it never starts a run, so browsing it costs nothing.
        </p>
      </div>

      <section className="card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">{AGENT.name}</h2>
            <p className="max-w-2xl text-sm text-slate-600">{AGENT.description}</p>
          </div>
          <div className="space-y-1 text-right text-sm">
            <div>
              <span className="text-slate-500">cron </span>
              <code data-testid="cron" className="rounded bg-slate-900 px-2 py-0.5 text-white">{AGENT.cron}</code>
            </div>
            <div className="text-xs text-slate-500">{AGENT.cronHuman}</div>
            <div className="text-xs">
              Model <code>{AGENT.model}</code> ·{' '}
              <span className="text-amber-700">schedule disabled by default in the repo</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <SourceLink path={FILES.agent} label="View Agent SDK script" />
          <SourceLink path={FILES.workflow} label="View GitHub Actions workflow" />
          <SourceLink path={FILES.fixtures} label="View synthetic appointments" />
        </div>
      </section>

      <section className="card space-y-3 p-0">
        <div className="px-5 pt-5">
          <h2 className="font-semibold">Recent runs</h2>
          <p className="text-xs text-slate-500">
            Seeded log in the exact record shape <code>agents/morning-summary.ts</code> prints. Outputs contain only masked
            tokens; synthetic schedule.
          </p>
        </div>
        <table className="w-full">
          <thead className="border-y border-slate-200 bg-slate-50">
            <tr>
              <th className="th">Started (UTC)</th>
              <th className="th">Status</th>
              <th className="th">Duration</th>
              <th className="th">PHI guard events</th>
              <th className="th">Output</th>
            </tr>
          </thead>
          <tbody>
            {AGENT_RUNS.map((r) => (
              <tr key={r.id} data-testid="run-row" className="border-b border-slate-100 last:border-0">
                <td className="td whitespace-nowrap font-mono text-xs">
                  {r.startedAt.replace('T', ' ').replace('Z', '')}
                  <div className="text-[10px] text-slate-400">{r.id}</div>
                </td>
                <td className="td">
                  <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${r.status === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {r.status}
                  </span>
                </td>
                <td className="td font-mono text-xs">{fmtDuration(r.durationMs)}</td>
                <td className="td text-xs">
                  <span data-testid="guard-events" className="font-mono">
                    {r.guardEvents.masked} masked · {r.guardEvents.blocked} blocked
                  </span>
                  <div className="text-slate-400">{r.guardEvents.identifiers} identifiers tokenized</div>
                </td>
                <td className="td w-1/2">
                  <details className="group">
                    <summary className="cursor-pointer text-sm text-teal-800">View output</summary>
                    <pre data-testid="run-output" className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs">{r.outputSummary}</pre>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
