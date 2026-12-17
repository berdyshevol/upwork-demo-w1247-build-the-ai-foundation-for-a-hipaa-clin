import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const REPO = 'https://github.com/berdyshevol/upwork-demo-w1247-build-the-ai-foundation-for-a-hipaa-clin/blob/main/';

const pages: [string, string, RegExp][] = [
  ['/', 'View plugin manifest', /plugin\/\.claude-plugin\/plugin\.json$/],
  ['/guard', 'View hook source', /plugin\/hooks\/phi-guard\.mjs$/],
  ['/skills', 'View skills folder', /plugin\/skills$/],
  ['/skills/prior-auth-letter', 'View skill file', /plugin\/skills\/prior-auth-letter\/SKILL\.md$/],
  ['/agents', 'View Agent SDK script', /agents\/morning-summary\.ts$/],
  ['/agents', 'View GitHub Actions workflow', /\.github\/workflows\/morning-summary\.yml$/],
];

test('AC5: every page links to the matching file in the public repo, and that file exists', async ({ page }) => {
  for (const [path, name, re] of pages) {
    await page.goto(path);
    const link = page.getByRole('link', { name });
    await expect(link).toBeVisible();
    const href = (await link.getAttribute('href')) ?? '';
    expect(href.startsWith(REPO), `${path}: ${href}`).toBe(true);
    expect(href).toMatch(re);
    expect(existsSync(join(process.cwd(), href.slice(REPO.length))), href).toBe(true);
  }
  await page.goto('/skills/prior-auth-letter');
  const evalHref = await page.getByRole('link', { name: 'View eval fixtures' }).getAttribute('href');
  expect(existsSync(join(process.cwd(), (evalHref ?? '').slice(REPO.length)))).toBe(true);
});

test('FR10: every page labels patient data as synthetic', async ({ page }) => {
  for (const path of ['/', '/skills', '/skills/prior-auth-letter', '/guard', '/agents']) {
    await page.goto(path);
    await expect(page.getByTestId('synthetic-banner')).toContainText('synthetic');
  }
});
