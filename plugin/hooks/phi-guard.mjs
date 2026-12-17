#!/usr/bin/env node
// Claude Code UserPromptSubmit hook: keeps PHI out of prompts and out of logs.
//
// - Reads the hook payload ({ prompt, session_id, ... }) from stdin.
// - Runs the same deterministic masker the web demo uses (./lib/phi.mjs).
// - No PHI: exits 0, the prompt goes through untouched.
// - PHI found: blocks the prompt and hands back the masked version to resend.
//   A hook cannot rewrite a prompt in place, so "allowed (masked)" means
//   "allowed once you send the masked text".
// - SSN or too many identifiers: blocks with the reason, no masked text offered.
// - Appends one audit line per check to $CLINIC_AUDIT_LOG (default
//   ~/.clinic-agent/audit.jsonl): timestamp, verdict, PHI types, counts.
//   The raw prompt is never written anywhere.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { guard } from './lib/phi.mjs';

const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
const result = guard(payload.prompt ?? '');

const logPath = process.env.CLINIC_AUDIT_LOG ?? join(homedir(), '.clinic-agent', 'audit.jsonl');
try {
  mkdirSync(dirname(logPath), { recursive: true });
  appendFileSync(
    logPath,
    JSON.stringify({
      ts: new Date().toISOString(),
      source: 'claude-code-hook',
      verdict: result.total === 0 ? 'allowed' : result.verdict,
      phiTypes: result.detections.map((d) => d.type),
      counts: Object.fromEntries(result.detections.map((d) => [d.type, d.count])),
    }) + '\n',
  );
} catch {
  // An unwritable log must not let PHI through; the decision below still applies.
}

if (result.total === 0) process.exit(0);

const reason =
  result.verdict === 'blocked'
    ? `PHI guard blocked this prompt. ${result.reason}`
    : `PHI guard: ${result.total} identifier(s) found (${result.detections.map((d) => `${d.type} x${d.count}`).join(', ')}). Resend this masked version instead:\n\n${result.masked}`;

process.stdout.write(JSON.stringify({ decision: 'block', reason }));
process.exit(0);
