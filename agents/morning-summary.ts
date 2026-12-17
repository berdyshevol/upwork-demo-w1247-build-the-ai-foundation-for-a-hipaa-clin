// "Morning appointments summary" cloud agent (Claude Agent SDK, TypeScript).
//
// 1. Loads today's appointments (synthetic fixtures in ./fixtures).
// 2. Runs every note through the same PHI guard the Claude Code hook uses
//    (../plugin/hooks/lib/phi.mjs). Blocked notes are dropped, never sent.
// 3. Asks Claude for a huddle summary of the masked list, with the clinic
//    plugin loaded so the shared skills and the prompt hook apply here too.
// 4. Prints one JSON run record (the shape the web demo's /agents page shows).
//    The record holds counts and the model's masked output, never raw notes.
//
// Run locally:  cd agents && npm install && npm start
// Scheduled:    .github/workflows/morning-summary.yml (cron, disabled by default)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { query } from '@anthropic-ai/claude-agent-sdk';
import { guard } from '../plugin/hooks/lib/phi.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixtures = JSON.parse(readFileSync(join(here, 'fixtures', 'appointments.json'), 'utf8'));

const startedAt = new Date();
const guardEvents = { masked: 0, blocked: 0, identifiers: 0 };

const lines: string[] = [];
for (const a of fixtures.appointments as { time: string; provider: string; type: string; note: string }[]) {
  const g = guard(a.note);
  guardEvents.identifiers += g.total;
  if (g.verdict === 'blocked') {
    guardEvents.blocked += 1;
    lines.push(`${a.time} ${a.provider} | ${a.type} | [note withheld by PHI guard: ${g.reason}]`);
    continue;
  }
  if (g.total > 0) guardEvents.masked += 1;
  lines.push(`${a.time} ${a.provider} | ${a.type} | ${g.masked}`);
}

const prompt = `Today's schedule at ${fixtures.clinic} (${fixtures.date}). Patient identifiers are typed tokens; keep them as tokens.

${lines.join('\n')}

Write the morning huddle summary: a one-line count by provider, then only the items that need action before the visit (auth pending, anticoagulant holds, missing forms, consents). Under 120 words.`;

let outputSummary = '';
let status: 'success' | 'failed' = 'failed';
try {
  for await (const msg of query({
    prompt,
    options: {
      model: process.env.AGENT_MODEL ?? 'claude-haiku-4-5',
      maxTurns: 1,
      allowedTools: [],
      plugins: [{ type: 'local', path: join(here, '..', 'plugin') }],
    },
  })) {
    if (msg.type === 'result') {
      if (msg.subtype === 'success') {
        outputSummary = msg.result;
        status = 'success';
      } else {
        outputSummary = `Agent ended with ${msg.subtype}`;
      }
    }
  }
} catch (e) {
  outputSummary = `Run failed: ${e instanceof Error ? e.message : String(e)}`;
}

const record = {
  id: `run-${startedAt.toISOString().slice(0, 10)}-${startedAt.getTime().toString(36).slice(-4)}`,
  startedAt: startedAt.toISOString(),
  durationMs: Date.now() - startedAt.getTime(),
  status,
  guardEvents,
  outputSummary,
};
console.log(JSON.stringify(record, null, 2));
if (status !== 'success') process.exit(1);
