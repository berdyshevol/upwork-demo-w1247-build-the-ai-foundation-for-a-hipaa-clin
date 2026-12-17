// Seeded run log for the "Morning appointments summary" agent, in the record shape
// agents/morning-summary.ts prints. Synthetic schedule, masked output only.

export interface AgentRun {
  id: string;
  startedAt: string;
  durationMs: number;
  status: 'success' | 'failed';
  guardEvents: { masked: number; blocked: number; identifiers: number };
  outputSummary: string;
}

export const AGENT = {
  name: 'Morning appointments summary',
  cron: '45 11 * * 1-5',
  cronHuman: 'Weekdays at 06:45 America/New_York (11:45 UTC, GitHub Actions runs cron in UTC)',
  enabled: false,
  model: 'claude-haiku-4-5',
  description:
    'Before the morning huddle, reads the day\'s schedule, masks every note with the PHI guard, drops anything the guard blocks, and posts a short action list for the front desk and providers.',
};

export const AGENT_RUNS: AgentRun[] = [
  {
    id: 'run-2026-12-16-7k2q',
    startedAt: '2026-12-16T11:45:07Z',
    durationMs: 14820,
    status: 'success',
    guardEvents: { masked: 6, blocked: 1, identifiers: 17 },
    outputSummary: `7 visits: Dr. Okafor 2, Dr. Chen 3, PA Rivera 2.
Action before visit:
- 07:40 [NAME] (new knee): MRI prior auth pending since 12/09. Call payer before 07:30.
- 08:20 [NAME]: on apixaban. Confirm 3-day hold or reschedule the injection.
- 09:00 [NAME]: workers comp employer form missing. Ask at check-in.
- 09:20 [NAME]: guardian consent signature needed (minor).
- 09:40: note withheld by PHI guard (contained an SSN). Front desk: re-enter without the SSN.`,
  },
  {
    id: 'run-2026-12-15-3m9d',
    startedAt: '2026-12-15T11:45:04Z',
    durationMs: 12310,
    status: 'success',
    guardEvents: { masked: 5, blocked: 0, identifiers: 11 },
    outputSummary: `5 visits: Dr. Okafor 3, PA Rivera 2.
Action before visit:
- 08:00 [NAME]: post-op 2 wk, staples out. Suture kit to room 2.
- 08:40 [NAME]: bring outside MRI disc; radiology upload not received.
No other holds.`,
  },
  {
    id: 'run-2026-12-12-x81p',
    startedAt: '2026-12-12T11:45:06Z',
    durationMs: 31944,
    status: 'failed',
    guardEvents: { masked: 4, blocked: 2, identifiers: 21 },
    outputSummary:
      'Run failed after the guard step: 2 of 6 notes blocked (PHI density 9 and 8 identifiers, pasted intake forms). The remaining 4 masked notes were summarized but the post to the huddle channel timed out. Retried manually at 07:02.',
  },
  {
    id: 'run-2026-12-11-q0vb',
    startedAt: '2026-12-11T11:45:05Z',
    durationMs: 11078,
    status: 'success',
    guardEvents: { masked: 4, blocked: 0, identifiers: 8 },
    outputSummary: `4 visits: Dr. Chen 4.
Action before visit:
- 08:20 [NAME]: steroid injection, confirm no blood thinners x3 days.
- 09:00 [NAME]: interpreter (Spanish) requested.`,
  },
];
