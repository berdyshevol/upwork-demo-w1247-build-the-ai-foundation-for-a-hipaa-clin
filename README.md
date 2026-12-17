# Clinic Agent Platform: HIPAA-safe AI foundation (demo)

## Live demo

https://upwork-demo-w1247-build-the-ai-foun.vercel.app


A working demo of the base layer for a specialty clinic's internal AI tools. All patient data is synthetic.

It has two halves that share code:

1. **A web demo** (Next.js, no login) that shows the three pillars:
   - **Shared skills catalog** (`/skills`): versioned skills owned by Front Desk, Billing and Clinical, with change
     history, eval scores per version, visitor feedback that becomes a proposed change, and a seeded improvement run
     (feedback → edit → evals → new version) bumping *Prior-auth letter drafter* from v1.2 to v1.3 with 5/5 eval cases passing.
   - **PHI guard playground** (`/guard`): paste text and get it back with `[NAME]`, `[DOB]`, `[MRN]`, `[PHONE]`, `[EMAIL]`,
     `[SSN]`, `[ADDRESS]` tokens and a verdict: *allowed (masked)*, or *blocked* when there is an SSN or more than 6
     identifiers. Every check lands in an audit trail that records verdict, PHI types and counts, never the text.
   - **Scheduled agent** (`/agents`): the *Morning appointments summary* agent's cron, run log, PHI-guard events per run and
     each run's (masked) output.
2. **An installable Claude Code plugin** in this same repo:

   | Path | What it is |
   |---|---|
   | `.claude-plugin/marketplace.json` | marketplace entry so the repo can be added with `/plugin marketplace add` |
   | `plugin/.claude-plugin/plugin.json` | plugin manifest |
   | `plugin/skills/*/SKILL.md` | the shared skills (generated from `data/skills.ts` by `scripts/sync-skill-files.ts`) |
   | `plugin/hooks/phi-guard.mjs` | `UserPromptSubmit` hook: blocks prompts containing PHI and hands back the masked version; writes a text-free audit line |
   | `plugin/hooks/lib/phi.mjs` | the deterministic masker. The hook, the agent and the web demo's `POST /api/guard` all import this file |
   | `plugin/evals/prior-auth-letter.json` | eval fixture set for the improvement run |
   | `agents/morning-summary.ts` | Claude Agent SDK script: masks the day's appointments, drops blocked notes, summarizes the rest |
   | `.github/workflows/morning-summary.yml` | GitHub Actions cron for the agent. **The schedule is disabled by default** |

Install the plugin in Claude Code:

```
/plugin marketplace add berdyshevol/upwork-demo-w1247-build-the-ai-foundation-for-a-hipaa-clin
/plugin install clinic-foundation@clinic-agent-platform
```

## Run the web demo locally

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # production build
pnpm exec playwright install chromium
pnpm test         # Playwright acceptance tests (PORT=3101 pnpm test if 3000 is taken)
```

The guard API can be called directly:

```bash
curl -s localhost:3000/api/guard -H 'content-type: application/json' \
  -d '{"text":"John Smith, DOB 04/12/1968, MRN 00483921, (434) 555-0192"}'
# {"masked":"[NAME], DOB [DOB], MRN [MRN], [PHONE]","verdict":"allowed (masked)", ...}
```

## Run the agent locally

```bash
cd agents && npm install && npm start
```

It needs Claude Code credentials in the environment. The repo has no key and the web demo never starts a run.

## AI on the web demo (optional, bring your own key)

Only **Try this skill** on a skill page calls a model, and the note always goes through the PHI guard first. A blocked note
is never sent. Paste your own Anthropic, OpenAI or Google key in `/settings`: it stays in your browser's localStorage and
calls the provider directly from the browser. Without a key, the deployed demo can fall back to the author's shared,
queued endpoint (slow). That endpoint is configured with the server-only `DEMO_LLM_URL` variable. If it is not set, the
feature shows a hint to add a key, and everything else works without AI.

## Design notes and limits

- **Visitor state lives in cookies, not server memory.** The audit trail (last 20 checks), feedback (last 10, masked
  before saving) and "published v1.3" all ride in httpOnly cookies, because a serverless deploy runs on several
  instances that share no memory. Each visitor sees their own sandbox, and it resets when the cookie expires.
- **Detection is rule-based on purpose:** regex plus a first-name dictionary. It is deterministic and auditable but will
  miss unusual names. A production setup would add a second detector, a BAA-covered model provider and hosting, and an
  EHR data source in place of the fixtures.
- Seeded skills, eval results and agent runs are read-only JSON/TS in `data/`. Real merging of feedback into skills, live
  eval execution and live agent runs from the web UI are out of scope.
