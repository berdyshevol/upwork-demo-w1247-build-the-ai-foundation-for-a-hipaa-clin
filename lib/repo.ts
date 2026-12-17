export const REPO_URL = 'https://github.com/berdyshevol/upwork-demo-w1247-build-the-ai-foundation-for-a-hipaa-clin';

/** Link to a file (or folder) in the public repo. */
export function repoFile(path: string): string {
  return `${REPO_URL}/blob/main/${path}`;
}

export const FILES = {
  manifest: 'plugin/.claude-plugin/plugin.json',
  marketplace: '.claude-plugin/marketplace.json',
  hook: 'plugin/hooks/phi-guard.mjs',
  hookConfig: 'plugin/hooks/hooks.json',
  masker: 'plugin/hooks/lib/phi.mjs',
  skills: 'plugin/skills',
  skill: (slug: string) => `plugin/skills/${slug}/SKILL.md`,
  evals: (slug: string) => `plugin/evals/${slug}.json`,
  agent: 'agents/morning-summary.ts',
  workflow: '.github/workflows/morning-summary.yml',
  fixtures: 'agents/fixtures/appointments.json',
};
