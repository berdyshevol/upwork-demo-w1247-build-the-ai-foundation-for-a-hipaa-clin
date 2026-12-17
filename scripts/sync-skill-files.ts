// Writes plugin/skills/<slug>/SKILL.md and plugin/evals/<slug>.json from data/skills.ts,
// so the web catalog and the installable plugin never drift apart.
// Run: node --experimental-strip-types scripts/sync-skill-files.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SKILLS, IMPROVEMENT_RUNS } from '../data/skills.ts';

for (const s of SKILLS) {
  const dir = join('plugin', 'skills', s.slug);
  mkdirSync(dir, { recursive: true });
  const md = `---
name: ${s.slug}
description: ${s.description}
metadata:
  display-name: ${s.name}
  owner: ${s.department}
  version: ${s.version}
  updated: ${s.updated}
---

# ${s.name} (${s.version})

${s.instructions}

## Changelog

${s.history.map((h) => `- ${h.version} (${h.date}, ${h.department}): ${h.summary}`).join('\n')}
`;
  writeFileSync(join(dir, 'SKILL.md'), md);
}

mkdirSync(join('plugin', 'evals'), { recursive: true });
for (const run of IMPROVEMENT_RUNS) {
  writeFileSync(
    join('plugin', 'evals', `${run.skillSlug}.json`),
    JSON.stringify(
      {
        skill: run.skillSlug,
        note: 'Synthetic cases. Inputs contain only typed tokens, never real identifiers.',
        cases: run.evalCases.map(({ id, input, expected }) => ({ id, input, expected })),
      },
      null,
      2,
    ) + '\n',
  );
}
console.log(`wrote ${SKILLS.length} skills, ${IMPROVEMENT_RUNS.length} eval sets`);
